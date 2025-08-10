"""
Project repository for database operations
"""
from typing import Optional, List, Tuple, Dict, Any
from sqlalchemy import select, and_, or_, func, text, desc, asc, case
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload, joinedload

from app.models.project import Project, ProjectFlag
from app.models.rating import Rating
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectFilters


class ProjectRepository:
    """Repository for project database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_by_id(self, project_id: int, user_role: str = None, user_org_id: int = None) -> Optional[Project]:
        """Get project by ID with access control"""
        query = (
            select(Project)
            .options(
                selectinload(Project.project_flags),
                selectinload(Project.owner_organization)
            )
            .where(Project.id == project_id)
        )
        
        # Apply access control for non-admin users
        if user_role != "ADMIN":
            if user_role == "INVESTOR":
                query = query.where(and_(Project.is_published == True, Project.is_vetted == True))
            elif user_role == "DEVELOPER":
                query = query.where(
                    or_(
                        Project.owner_org_id == user_org_id,
                        and_(Project.is_published == True, Project.is_vetted == True)
                    )
                )
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_by_slug(self, slug: str, user_role: str = None, user_org_id: int = None) -> Optional[Project]:
        """Get project by slug with access control"""
        query = (
            select(Project)
            .options(
                selectinload(Project.project_flags),
                selectinload(Project.owner_organization)
            )
            .where(Project.slug == slug)
        )
        
        # Apply access control
        if user_role != "ADMIN":
            if user_role == "INVESTOR":
                query = query.where(and_(Project.is_published == True, Project.is_vetted == True))
            elif user_role == "DEVELOPER":
                query = query.where(
                    or_(
                        Project.owner_org_id == user_org_id,
                        and_(Project.is_published == True, Project.is_vetted == True)
                    )
                )
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def create(self, project_create: ProjectCreate) -> Project:
        """Create new project"""
        # Generate slug from title
        slug = self._generate_slug(project_create.title)
        
        db_project = Project(
            slug=slug,
            title=project_create.title,
            summary=project_create.summary,
            description=project_create.description,
            country=project_create.country,
            sector=project_create.sector,
            stage=project_create.stage,
            currency=project_create.currency,
            ticket_usd=project_create.ticket_usd,
            timeline_months=project_create.timeline_months,
            irr_min=project_create.irr_min,
            irr_max=project_create.irr_max,
            risk_level=project_create.risk_level,
            readiness_pct=project_create.readiness_pct,
            owner_org_id=project_create.owner_org_id,
            is_published=project_create.is_published,
            location=project_create.location,
            project_size_mw=project_create.project_size_mw,
            expected_return=project_create.expected_return,
            debt_equity_ratio=project_create.debt_equity_ratio,
            construction_start=project_create.construction_start,
            commercial_operation=project_create.commercial_operation,
        )
        
        self.db.add(db_project)
        await self.db.flush()  # Get the ID without committing
        
        # Create project flags if provided
        if project_create.project_flags:
            db_flags = ProjectFlag(
                project_id=db_project.id,
                data_vetted=project_create.project_flags.data_vetted,
                hedge_available=project_create.project_flags.hedge_available,
                permits_in_hand=project_create.project_flags.permits_in_hand,
                blended_finance_fit=project_create.project_flags.blended_finance_fit,
                carbon_credits=project_create.project_flags.carbon_credits,
                dfi_backing=project_create.project_flags.dfi_backing,
            )
            self.db.add(db_flags)
        
        await self.db.commit()
        await self.db.refresh(db_project)
        
        # Load relationships
        result = await self.db.execute(
            select(Project)
            .options(
                selectinload(Project.project_flags),
                selectinload(Project.owner_organization)
            )
            .where(Project.id == db_project.id)
        )
        return result.scalar_one()
    
    async def update(self, project_id: int, project_update: ProjectUpdate, user_role: str, user_org_id: int) -> Optional[Project]:
        """Update project with access control"""
        # Get existing project
        result = await self.db.execute(
            select(Project).where(Project.id == project_id)
        )
        db_project = result.scalar_one_or_none()
        
        if not db_project:
            return None
        
        # Check permissions
        if user_role not in ["ADMIN", "ANALYST"] and db_project.owner_org_id != user_org_id:
            return None
        
        # Update fields
        update_data = project_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_project, field):
                setattr(db_project, field, value)
        
        await self.db.commit()
        await self.db.refresh(db_project)
        
        # Load relationships
        result = await self.db.execute(
            select(Project)
            .options(
                selectinload(Project.project_flags),
                selectinload(Project.owner_organization)
            )
            .where(Project.id == project_id)
        )
        return result.scalar_one()
    
    async def delete(self, project_id: int, user_role: str, user_org_id: int) -> bool:
        """Delete project with access control"""
        result = await self.db.execute(
            select(Project).where(Project.id == project_id)
        )
        db_project = result.scalar_one_or_none()
        
        if not db_project:
            return False
        
        # Check permissions
        if user_role not in ["ADMIN"] and db_project.owner_org_id != user_org_id:
            return False
        
        # Delete project flags first
        await self.db.execute(
            select(ProjectFlag).where(ProjectFlag.project_id == project_id)
        )
        
        await self.db.delete(db_project)
        await self.db.commit()
        return True
    
    async def list_with_filters(
        self, 
        filters: ProjectFilters, 
        user_role: str = None, 
        user_org_id: int = None
    ) -> Tuple[List[Project], int]:
        """List projects with filters, search, and pagination"""
        
        # Base query with latest rating
        query = (
            select(Project, Rating.afr_score, Rating.confidence_pct, Rating.created_at.label('rating_date'))
            .outerjoin(
                Rating,
                and_(
                    Rating.project_id == Project.id,
                    Rating.id == select(Rating.id)
                    .where(Rating.project_id == Project.id)
                    .order_by(Rating.created_at.desc())
                    .limit(1)
                    .scalar_subquery()
                )
            )
            .options(
                selectinload(Project.project_flags),
                selectinload(Project.owner_organization)
            )
        )
        
        # Apply access control
        if user_role == "INVESTOR":
            query = query.where(and_(Project.is_published == True, Project.is_vetted == True))
        elif user_role == "DEVELOPER":
            query = query.where(
                or_(
                    Project.owner_org_id == user_org_id,
                    and_(Project.is_published == True, Project.is_vetted == True)
                )
            )
        # ADMIN and ANALYST see all projects
        
        # Apply filters
        conditions = []
        
        # Full-text search
        if filters.q:
            search_condition = or_(
                Project.title.ilike(f"%{filters.q}%"),
                Project.summary.ilike(f"%{filters.q}%"),
                func.to_tsvector('english', Project.title + ' ' + Project.summary).match(filters.q)
            )
            conditions.append(search_condition)
        
        # Country filter
        if filters.country:
            conditions.append(Project.country.in_(filters.country))
        
        # Sector filter
        if filters.sector:
            conditions.append(Project.sector.in_(filters.sector))
        
        # Status filter
        if filters.status:
            status_conditions = []
            if "published" in filters.status:
                status_conditions.append(Project.is_published == True)
            if "vetted" in filters.status:
                status_conditions.append(Project.is_vetted == True)
            if status_conditions:
                conditions.append(or_(*status_conditions))
        
        # Risk level filter
        if filters.risk_level:
            conditions.append(Project.risk_level.in_(filters.risk_level))
        
        # Readiness filter
        if filters.readiness_min is not None:
            conditions.append(Project.readiness_pct >= filters.readiness_min)
        
        # IRR filter
        if filters.irr_min is not None:
            conditions.append(Project.irr_min >= filters.irr_min)
        
        # Ticket size filters
        if filters.ticket_min is not None:
            conditions.append(Project.ticket_usd >= filters.ticket_min)
        if filters.ticket_max is not None:
            conditions.append(Project.ticket_usd <= filters.ticket_max)
        
        # Timeline filter
        if filters.timeline_max is not None:
            conditions.append(Project.timeline_months <= filters.timeline_max)
        
        # Project flags filters
        if filters.hedge_available is not None:
            query = query.join(ProjectFlag).where(ProjectFlag.hedge_available == filters.hedge_available)
        
        if filters.blended_fit is not None:
            if ProjectFlag not in [t.entity_zero for t in query.column_descriptions]:
                query = query.join(ProjectFlag)
            query = query.where(ProjectFlag.blended_finance_fit == filters.blended_fit)
        
        # Apply all conditions
        if conditions:
            query = query.where(and_(*conditions))
        
        # Count total results
        count_query = select(func.count()).select_from(query.subquery())
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        # Apply sorting
        if filters.sort == "latest":
            query = query.order_by(desc(Project.created_at))
        elif filters.sort == "readiness_desc":
            query = query.order_by(desc(Project.readiness_pct))
        elif filters.sort == "risk_asc":
            # Map risk levels to sortable values
            risk_order = case(
                (Project.risk_level == 'low', 1),
                (Project.risk_level == 'medium', 2),
                (Project.risk_level == 'high', 3),
                else_=2
            )
            query = query.order_by(asc(risk_order))
        elif filters.sort == "ticket_desc":
            query = query.order_by(desc(Project.ticket_usd))
        elif filters.sort == "afr_score_desc":
            query = query.order_by(desc(Rating.afr_score))
        
        # Apply pagination
        offset = (filters.page - 1) * filters.page_size
        query = query.offset(offset).limit(filters.page_size)
        
        # Execute query
        result = await self.db.execute(query)
        rows = result.all()
        
        # Process results
        projects = []
        for row in rows:
            project = row.Project
            # Add rating data if available
            if hasattr(row, 'afr_score') and row.afr_score is not None:
                project.afr_score = row.afr_score
                project.confidence_pct = row.confidence_pct
                project.rating_date = row.rating_date
            projects.append(project)
        
        return projects, total
    
    def _generate_slug(self, title: str) -> str:
        """Generate URL-safe slug from title"""
        import re
        slug = re.sub(r'[^a-zA-Z0-9\s-]', '', title.lower())
        slug = re.sub(r'[\s-]+', '-', slug).strip('-')
        return slug[:100]  # Limit length