"""
Export endpoints
"""
from typing import Optional, Dict, Any, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks, Response
from fastapi.responses import StreamingResponse
import io
import csv
import json

from app.deps import get_current_active_user, get_project_repository
from app.repositories.project import ProjectRepository
from app.schemas.user import User
from app.schemas.project import ProjectFilters
from app.schemas.common import SuccessResponse

router = APIRouter()


@router.get("/projects.csv")
async def export_projects_csv(
    # Same filter parameters as project list
    q: Optional[str] = Query(None),
    country: Optional[List[str]] = Query(None),
    sector: Optional[List[str]] = Query(None),
    status: Optional[List[str]] = Query(None),
    risk_level: Optional[List[str]] = Query(None),
    readiness_min: Optional[int] = Query(None),
    irr_min: Optional[float] = Query(None),
    ticket_min: Optional[float] = Query(None),
    ticket_max: Optional[float] = Query(None),
    timeline_max: Optional[int] = Query(None),
    hedge_available: Optional[bool] = Query(None),
    blended_fit: Optional[bool] = Query(None),
    sort: Optional[str] = Query("latest"),
    
    current_user: User = Depends(get_current_active_user),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """Export filtered projects to CSV"""
    
    # Create filters (no pagination for export)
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
        page=1,
        page_size=10000  # Large number to get all results
    )
    
    # Get projects
    projects, total = await project_repo.list_with_filters(
        filters=filters,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow([
        'ID', 'Slug', 'Title', 'Country', 'Sector', 'Stage', 'Risk Level',
        'Ticket Size (USD)', 'IRR Min (%)', 'IRR Max (%)', 'Timeline (Months)',
        'Readiness (%)', 'AfroRisk Score', 'Confidence (%)', 'Is Published',
        'Is Vetted', 'Created At'
    ])
    
    # Write data rows
    for project in projects:
        writer.writerow([
            project.id,
            project.slug,
            project.title,
            project.country,
            project.sector,
            project.stage,
            project.risk_level,
            project.ticket_usd,
            project.irr_min,
            project.irr_max,
            project.timeline_months,
            project.readiness_pct,
            getattr(project, 'afr_score', ''),
            getattr(project, 'confidence_pct', ''),
            project.is_published,
            project.is_vetted,
            project.created_at.isoformat()
        ])
    
    # Create response
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode('utf-8')),
        media_type='text/csv',
        headers={"Content-Disposition": f"attachment; filename=afrorisk_projects_{total}_records.csv"}
    )


@router.get("/projects.json")
async def export_projects_json(
    # Same filter parameters as project list
    q: Optional[str] = Query(None),
    country: Optional[List[str]] = Query(None),
    sector: Optional[List[str]] = Query(None),
    status: Optional[List[str]] = Query(None),
    risk_level: Optional[List[str]] = Query(None),
    readiness_min: Optional[int] = Query(None),
    irr_min: Optional[float] = Query(None),
    ticket_min: Optional[float] = Query(None),
    ticket_max: Optional[float] = Query(None),
    timeline_max: Optional[int] = Query(None),
    hedge_available: Optional[bool] = Query(None),
    blended_fit: Optional[bool] = Query(None),
    sort: Optional[str] = Query("latest"),
    
    current_user: User = Depends(get_current_active_user),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """Export filtered projects to JSON"""
    
    # Create filters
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
        page=1,
        page_size=10000
    )
    
    # Get projects
    projects, total = await project_repo.list_with_filters(
        filters=filters,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    # Convert to JSON-serializable format
    export_data = {
        "metadata": {
            "total_records": total,
            "exported_at": str(datetime.utcnow()),
            "exported_by": current_user.email,
            "filters_applied": filters.model_dump()
        },
        "projects": []
    }
    
    for project in projects:
        project_data = {
            "id": project.id,
            "slug": project.slug,
            "title": project.title,
            "summary": project.summary,
            "country": project.country,
            "sector": project.sector,
            "stage": project.stage,
            "risk_level": project.risk_level,
            "ticket_usd": float(project.ticket_usd) if project.ticket_usd else None,
            "irr_min": float(project.irr_min) if project.irr_min else None,
            "irr_max": float(project.irr_max) if project.irr_max else None,
            "timeline_months": project.timeline_months,
            "readiness_pct": float(project.readiness_pct) if project.readiness_pct else None,
            "afr_score": float(getattr(project, 'afr_score', 0)) if hasattr(project, 'afr_score') else None,
            "confidence_pct": float(getattr(project, 'confidence_pct', 0)) if hasattr(project, 'confidence_pct') else None,
            "is_published": project.is_published,
            "is_vetted": project.is_vetted,
            "created_at": project.created_at.isoformat(),
            "updated_at": project.updated_at.isoformat()
        }
        export_data["projects"].append(project_data)
    
    # Create JSON response
    json_str = json.dumps(export_data, indent=2, default=str)
    
    return StreamingResponse(
        io.BytesIO(json_str.encode('utf-8')),
        media_type='application/json',
        headers={"Content-Disposition": f"attachment; filename=afrorisk_projects_{total}_records.json"}
    )