"""
Rating repository for database operations
"""
from typing import Optional, List
from datetime import datetime
from sqlalchemy import select, and_, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.rating import Rating
from app.schemas.rating import RatingCreate


class RatingRepository:
    """Repository for rating database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_latest_by_project(self, project_id: int) -> Optional[Rating]:
        """Get latest rating for a project"""
        result = await self.db.execute(
            select(Rating)
            .where(Rating.project_id == project_id)
            .order_by(desc(Rating.created_at))
            .limit(1)
        )
        return result.scalar_one_or_none()
    
    async def get_by_id(self, rating_id: int) -> Optional[Rating]:
        """Get rating by ID"""
        result = await self.db.execute(
            select(Rating).where(Rating.id == rating_id)
        )
        return result.scalar_one_or_none()
    
    async def create(self, rating_create: RatingCreate, verifier_id: int = None) -> Rating:
        """Create new rating"""
        db_rating = Rating(
            project_id=rating_create.project_id,
            afr_score=rating_create.afr_score,
            confidence_pct=rating_create.confidence_pct,
            methodology_version=rating_create.methodology_version,
            pillar_jsonb=rating_create.pillar_jsonb,
            data_sources=rating_create.data_sources,
            calculation_notes=rating_create.calculation_notes,
            verifier_id=verifier_id,
            last_verified_at=datetime.utcnow() if verifier_id else None,
        )
        
        self.db.add(db_rating)
        await self.db.commit()
        await self.db.refresh(db_rating)
        return db_rating
    
    async def get_history_by_project(self, project_id: int, limit: int = 10) -> List[Rating]:
        """Get rating history for a project"""
        result = await self.db.execute(
            select(Rating)
            .where(Rating.project_id == project_id)
            .order_by(desc(Rating.created_at))
            .limit(limit)
        )
        return list(result.scalars().all())
    
    async def verify_rating(self, rating_id: int, verifier_id: int) -> Optional[Rating]:
        """Mark rating as verified"""
        result = await self.db.execute(
            select(Rating).where(Rating.id == rating_id)
        )
        db_rating = result.scalar_one_or_none()
        
        if not db_rating:
            return None
        
        db_rating.verifier_id = verifier_id
        db_rating.last_verified_at = datetime.utcnow()
        
        await self.db.commit()
        await self.db.refresh(db_rating)
        return db_rating
    
    async def get_project_ratings_summary(self) -> dict:
        """Get summary statistics of project ratings"""
        # This would include aggregate queries for dashboard statistics
        # Implementation depends on specific requirements
        pass