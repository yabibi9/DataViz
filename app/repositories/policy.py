"""
Policy repository for database operations
"""
from typing import Optional, List, Tuple
from datetime import datetime, timedelta
from sqlalchemy import select, and_, or_, desc, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.policy import PolicyEvent
from app.schemas.common import PolicyEventCreate


class PolicyRepository:
    """Repository for policy event database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_by_id(self, event_id: int) -> Optional[PolicyEvent]:
        """Get policy event by ID"""
        result = await self.db.execute(
            select(PolicyEvent).where(PolicyEvent.id == event_id)
        )
        return result.scalar_one_or_none()
    
    async def create(self, event_create: PolicyEventCreate, verifier_id: int) -> PolicyEvent:
        """Create new policy event"""
        db_event = PolicyEvent(
            country=event_create.country,
            sector=event_create.sector,
            event_type=event_create.event_type,
            title=event_create.title,
            description=event_create.description,
            date_effective=event_create.date_effective,
            impact_tag=event_create.impact_tag,
            source_url=event_create.source_url,
            confidence_score=event_create.confidence_score,
            affected_projects=event_create.affected_projects,
            verifier_id=verifier_id,
        )
        
        self.db.add(db_event)
        await self.db.commit()
        await self.db.refresh(db_event)
        return db_event
    
    async def list_with_filters(
        self,
        countries: List[str] = None,
        sectors: List[str] = None,
        impact_tags: List[str] = None,
        event_types: List[str] = None,
        date_from: datetime = None,
        date_to: datetime = None,
        page: int = 1,
        page_size: int = 20
    ) -> Tuple[List[PolicyEvent], int]:
        """List policy events with filters"""
        
        query = select(PolicyEvent)
        conditions = []
        
        # Apply filters
        if countries:
            conditions.append(PolicyEvent.country.in_(countries))
        
        if sectors:
            conditions.append(PolicyEvent.sector.in_(sectors))
        
        if impact_tags:
            conditions.append(PolicyEvent.impact_tag.in_(impact_tags))
        
        if event_types:
            conditions.append(PolicyEvent.event_type.in_(event_types))
        
        if date_from:
            conditions.append(PolicyEvent.date_effective >= date_from)
        
        if date_to:
            conditions.append(PolicyEvent.date_effective <= date_to)
        
        # Apply conditions
        if conditions:
            query = query.where(and_(*conditions))
        
        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        count_result = await self.db.execute(count_query)
        total = count_result.scalar()
        
        # Apply pagination and sorting
        query = query.order_by(desc(PolicyEvent.date_effective))
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        
        result = await self.db.execute(query)
        events = list(result.scalars().all())
        
        return events, total
    
    async def get_recent_by_country(self, country: str, days: int = 30) -> List[PolicyEvent]:
        """Get recent policy events for a specific country"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        result = await self.db.execute(
            select(PolicyEvent)
            .where(
                and_(
                    PolicyEvent.country == country,
                    PolicyEvent.date_effective >= cutoff_date
                )
            )
            .order_by(desc(PolicyEvent.date_effective))
        )
        return list(result.scalars().all())
    
    async def get_affecting_projects(self, project_ids: List[int]) -> List[PolicyEvent]:
        """Get policy events affecting specific projects"""
        # Convert project IDs to strings for LIKE search
        project_id_strs = [str(pid) for pid in project_ids]
        
        conditions = []
        for pid_str in project_id_strs:
            conditions.append(PolicyEvent.affected_projects.like(f"%{pid_str}%"))
        
        if not conditions:
            return []
        
        result = await self.db.execute(
            select(PolicyEvent)
            .where(or_(*conditions))
            .order_by(desc(PolicyEvent.date_effective))
        )
        return list(result.scalars().all())