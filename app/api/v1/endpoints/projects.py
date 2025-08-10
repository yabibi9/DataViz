"""
Project endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.deps import (
    get_current_active_user, 
    require_developer, 
    require_analyst,
    validate_pagination,
    get_project_repository,
    audit_context
)
from app.repositories.project import ProjectRepository
from app.schemas.user import User
from app.schemas.project import (
    Project, 
    ProjectCreate, 
    ProjectUpdate, 
    ProjectWithRating,
    ProjectListResponse,
    ProjectFilters
)
from app.schemas.common import SuccessResponse

router = APIRouter()


@router.get("/", response_model=ProjectListResponse)
async def list_projects(
    # Query parameters for filtering
    q: Optional[str] = Query(None, description="Search query"),
    country: Optional[List[str]] = Query(None, description="Country codes"),
    sector: Optional[List[str]] = Query(None, description="Sectors"),
    status: Optional[List[str]] = Query(None, description="Status filters"),
    risk_level: Optional[List[str]] = Query(None, description="Risk levels"),
    readiness_min: Optional[int] = Query(None, ge=0, le=100, description="Minimum readiness percentage"),
    irr_min: Optional[float] = Query(None, ge=0, description="Minimum IRR"),
    ticket_min: Optional[float] = Query(None, ge=0, description="Minimum ticket size"),
    ticket_max: Optional[float] = Query(None, ge=0, description="Maximum ticket size"),
    timeline_max: Optional[int] = Query(None, ge=0, description="Maximum timeline in months"),
    hedge_available: Optional[bool] = Query(None, description="Hedge availability"),
    blended_fit: Optional[bool] = Query(None, description="Blended finance fit"),
    sort: Optional[str] = Query("latest", description="Sort order"),
    
    # Pagination
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Page size"),
    
    # Dependencies
    current_user: User = Depends(get_current_active_user),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """
    List investment projects with filtering, search, and pagination
    
    **Access Control:**
    - INVESTORS: Only published and vetted projects
    - DEVELOPERS: Own projects + published/vetted projects
    - ANALYSTS/ADMINS: All projects
    
    **Filters:**
    - q: Full-text search on title and summary
    - country: ISO 3-letter country codes
    - sector: Project sectors
    - status: published, vetted
    - risk_level: low, medium, high
    - readiness_min: Minimum readiness percentage
    - IRR and ticket size ranges
    - Project flags (hedge_available, blended_fit)
    
    **Sorting:**
    - latest: By creation date (default)
    - readiness_desc: By readiness percentage
    - risk_asc: By risk level (low to high)
    - ticket_desc: By ticket size
    - afr_score_desc: By AfroRisk score
    """
    
    # Create filters object
    filters = ProjectFilters(
        q=q,
        country=country or [],
        sector=sector or [],
        status=status or [],
        risk_level=risk_level or [],
        readiness_min=readiness_min,
        irr_min=irr_min,
        ticket_min=ticket_min,
        ticket_max=ticket_max,
        timeline_max=timeline_max,
        hedge_available=hedge_available,
        blended_fit=blended_fit,
        sort=sort,
        page=page,
        page_size=page_size
    )
    
    # Get projects with access control
    projects, total = await project_repo.list_with_filters(
        filters=filters,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    # Convert to response format
    projects_with_rating = []
    for project in projects:
        project_dict = project.__dict__.copy()
        
        # Add rating data if available
        if hasattr(project, 'afr_score'):
            project_dict.update({
                'afr_score': project.afr_score,
                'confidence_pct': project.confidence_pct,
                'rating_date': project.rating_date
            })
        
        projects_with_rating.append(ProjectWithRating(**project_dict))
    
    return ProjectListResponse(
        projects=projects_with_rating,
        total=total,
        page=page,
        page_size=page_size,
        has_next=page * page_size < total
    )


@router.get("/{slug}", response_model=ProjectWithRating)
async def get_project_by_slug(
    slug: str,
    current_user: User = Depends(get_current_active_user),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """Get project details by slug with access control"""
    
    project = await project_repo.get_by_slug(
        slug=slug,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Get latest rating
    from app.deps import get_rating_repository
    from app.repositories.rating import RatingRepository
    rating_repo = RatingRepository(project_repo.db)
    latest_rating = await rating_repo.get_latest_by_project(project.id)
    
    # Convert to response
    project_dict = project.__dict__.copy()
    if latest_rating:
        project_dict.update({
            'afr_score': latest_rating.afr_score,
            'confidence_pct': latest_rating.confidence_pct,
            'rating_date': latest_rating.created_at
        })
    
    return ProjectWithRating(**project_dict)


@router.post("/", response_model=Project, status_code=status.HTTP_201_CREATED)
async def create_project(
    project_create: ProjectCreate,
    current_user: User = Depends(require_developer),
    project_repo: ProjectRepository = Depends(get_project_repository),
    audit: dict = Depends(audit_context)
):
    """
    Create new investment project
    
    **Access:** DEVELOPER, ANALYST, ADMIN
    
    **Auto-generated:** slug (from title), timestamps
    
    **Validation:** Country codes, risk levels, percentages
    """
    
    # Set owner organization for developers
    if current_user.role == "DEVELOPER":
        project_create.owner_org_id = current_user.org_id
    
    project = await project_repo.create(project_create)
    
    # Log audit trail
    # TODO: Implement audit logging service
    
    return project


@router.patch("/{project_id}", response_model=Project)
async def update_project(
    project_id: int,
    project_update: ProjectUpdate,
    current_user: User = Depends(require_developer),
    project_repo: ProjectRepository = Depends(get_project_repository),
    audit: dict = Depends(audit_context)
):
    """
    Update project
    
    **Access Control:**
    - DEVELOPERS: Only own organization's projects
    - ANALYSTS/ADMINS: Any project
    """
    
    project = await project_repo.update(
        project_id=project_id,
        project_update=project_update,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied"
        )
    
    # Log audit trail
    # TODO: Implement audit logging service
    
    return project


@router.delete("/{project_id}", response_model=SuccessResponse)
async def delete_project(
    project_id: int,
    current_user: User = Depends(require_developer),
    project_repo: ProjectRepository = Depends(get_project_repository),
    audit: dict = Depends(audit_context)
):
    """
    Delete project
    
    **Access:** ADMIN only (or project owner for soft delete)
    """
    
    success = await project_repo.delete(
        project_id=project_id,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied"
        )
    
    # Log audit trail
    # TODO: Implement audit logging service
    
    return SuccessResponse(message="Project deleted successfully")


@router.get("/compare", response_model=List[ProjectWithRating])
async def compare_projects(
    ids: str = Query(..., description="Comma-separated project IDs"),
    current_user: User = Depends(get_current_active_user),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """
    Compare multiple projects side-by-side
    
    **Usage:** `/v1/projects/compare?ids=1,2,3`
    
    **Returns:** List of projects with ratings for comparison
    """
    
    try:
        project_ids = [int(id.strip()) for id in ids.split(",")]
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid project IDs format"
        )
    
    if len(project_ids) > 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot compare more than 10 projects"
        )
    
    projects_with_ratings = []
    
    for project_id in project_ids:
        project = await project_repo.get_by_id(
            project_id=project_id,
            user_role=current_user.role,
            user_org_id=current_user.org_id
        )
        
        if project:
            # Get latest rating
            from app.repositories.rating import RatingRepository
            rating_repo = RatingRepository(project_repo.db)
            latest_rating = await rating_repo.get_latest_by_project(project.id)
            
            # Convert to response
            project_dict = project.__dict__.copy()
            if latest_rating:
                project_dict.update({
                    'afr_score': latest_rating.afr_score,
                    'confidence_pct': latest_rating.confidence_pct,
                    'rating_date': latest_rating.created_at
                })
            
            projects_with_ratings.append(ProjectWithRating(**project_dict))
    
    return projects_with_ratings