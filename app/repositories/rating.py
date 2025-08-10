"""
Rating repository for database operations
"""
from typing import List, Optional, Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select, desc
from decimal import Decimal

from app.models.rating import Rating
from app.models.project import Project


class RatingRepository:
    """Repository for rating database operations"""
    
    def __init__(self, db_session: AsyncSession):
        self.db = db_session
    
    async def create_rating(
        self,
        project_id: int,
        afr_score: Decimal,
        confidence_pct: int,
        pillars: Dict[str, float],
        inputs: Dict[str, Any],
        methodology_version: str = "1.0.0",
        verifier_id: Optional[int] = None
    ) -> Rating:
        """Create a new rating record"""
        
        rating = Rating(
            project_id=project_id,
            afr_score=afr_score,
            confidence_pct=confidence_pct,
            pillar_jsonb=pillars,
            inputs_jsonb=inputs,
            methodology_version=methodology_version,
            verifier_id=verifier_id
        )
        
        self.db.add(rating)
        await self.db.commit()
        await self.db.refresh(rating)
        
        return rating
    
    async def get_latest_rating(self, project_id: int) -> Optional[Rating]:
        """Get the most recent rating for a project"""
        
        query = (
            select(Rating)
            .where(Rating.project_id == project_id)
            .order_by(desc(Rating.created_at))
            .limit(1)
        )
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_rating_by_id(self, rating_id: int) -> Optional[Rating]:
        """Get a specific rating by ID"""
        
        query = (
            select(Rating)
            .options(selectinload(Rating.project))
            .where(Rating.id == rating_id)
        )
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_ratings_for_project(
        self, 
        project_id: int, 
        limit: int = 10
    ) -> List[Rating]:
        """Get rating history for a project"""
        
        query = (
            select(Rating)
            .where(Rating.project_id == project_id)
            .order_by(desc(Rating.created_at))
            .limit(limit)
        )
        
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def get_ratings_by_methodology(
        self, 
        methodology_version: str,
        limit: int = 100
    ) -> List[Rating]:
        """Get ratings by methodology version"""
        
        query = (
            select(Rating)
            .where(Rating.methodology_version == methodology_version)
            .order_by(desc(Rating.created_at))
            .limit(limit)
        )
        
        result = await self.db.execute(query)
        return list(result.scalars().all())
    
    async def update_rating_verification(
        self,
        rating_id: int,
        verifier_id: int,
        notes: Optional[str] = None
    ) -> Optional[Rating]:
        """Update rating verification status"""
        
        rating = await self.get_rating_by_id(rating_id)
        if not rating:
            return None
        
        rating.verifier_id = verifier_id
        if notes:
            rating.calculation_notes = notes
            
        await self.db.commit()
        await self.db.refresh(rating)
        
        return rating