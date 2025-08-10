"""
AfroRisk Rating API endpoints
"""
from typing import Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from decimal import Decimal

from app.db.database import get_db
from app.repositories.rating import RatingRepository
from app.repositories.project import ProjectRepository
from app.services.scoring import AfroRiskScoringService
from app.models.user import User
from app.api.dependencies import get_current_user

router = APIRouter(prefix="/ratings", tags=["ratings"])


class RatingComputeRequest(BaseModel):
    """Request model for computing ratings"""
    inputs: Dict[str, Any] = Field(..., description="Raw project and market data inputs")
    quality: Dict[str, float] = Field(..., description="Data quality assessment metrics")


class RatingResponse(BaseModel):
    """Response model for rating data"""
    id: int
    project_id: int
    afr_score: Decimal
    confidence_pct: int
    methodology_version: str
    pillars: Dict[str, float]
    created_at: str
    
    class Config:
        from_attributes = True


class PillarBreakdownResponse(BaseModel):
    """Detailed pillar breakdown with contributions"""
    pillar_scores: Dict[str, float]
    pillar_weights: Dict[str, float]  
    pillar_contributions: Dict[str, float]
    composite_score: float
    confidence_pct: int
    methodology_version: str


@router.post("/compute/{project_id}", response_model=Dict[str, Any])
async def compute_rating(
    project_id: int,
    request: RatingComputeRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Compute and persist AfroRisk rating for a project
    
    - **project_id**: ID of the project to rate
    - **inputs**: Dictionary of raw project and market data
    - **quality**: Data quality assessment metrics (ratios 0-1)
    
    Returns the computed rating with pillars, composite score, and confidence.
    """
    
    # Verify project exists
    project_repo = ProjectRepository(db)
    project = await project_repo.get_by_id(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Initialize scoring service
    scoring_service = AfroRiskScoringService(methodology_version="1.0.0")
    
    try:
        # Compute the rating
        from app.services.scoring import compute_rating
        result = compute_rating(
            inputs=request.inputs,
            quality=request.quality,
            methodology="1.0.0"
        )
        
        # Store in database
        rating_repo = RatingRepository(db)
        rating = await rating_repo.create_rating(
            project_id=project_id,
            afr_score=Decimal(str(result["afr_score"])),
            confidence_pct=result["confidence_pct"],
            pillars=result["pillars"],
            inputs=result["inputs"],
            methodology_version=result["methodology_version"]
        )
        
        # Schedule background tasks for related updates
        background_tasks.add_task(update_project_score_cache, project_id, result["afr_score"])
        
        # Return full result including database ID
        return {
            "id": rating.id,
            "afr_score": result["afr_score"],
            "confidence_pct": result["confidence_pct"],
            "pillars": result["pillars"],
            "methodology_version": result["methodology_version"],
            "created_at": rating.created_at.isoformat(),
            "computation_time_ms": "<300",  # Placeholder for actual timing
            "data_quality_summary": request.quality
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Rating computation failed: {str(e)}")


@router.get("/latest/{project_id}", response_model=RatingResponse)
async def get_latest_rating(
    project_id: int,
    db: AsyncSession = Depends(get_db)
):
    """Get the most recent rating for a project"""
    
    rating_repo = RatingRepository(db)
    rating = await rating_repo.get_latest_rating(project_id)
    
    if not rating:
        raise HTTPException(status_code=404, detail="No ratings found for this project")
    
    return RatingResponse(
        id=rating.id,
        project_id=rating.project_id,
        afr_score=rating.afr_score,
        confidence_pct=int(rating.confidence_pct),
        methodology_version=rating.methodology_version,
        pillars=rating.pillar_jsonb,
        created_at=rating.created_at.isoformat()
    )


@router.get("/breakdown/{project_id}", response_model=PillarBreakdownResponse)
async def get_pillar_breakdown(
    project_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get detailed pillar breakdown showing contributions to composite score
    
    Useful for analysts to understand what drives the AFR score.
    """
    
    rating_repo = RatingRepository(db) 
    rating = await rating_repo.get_latest_rating(project_id)
    
    if not rating:
        raise HTTPException(status_code=404, detail="No ratings found for this project")
    
    # Calculate pillar contributions (pillar_score × global_weight)
    from app.services.scoring import PILLAR_WEIGHTS_GLOBAL
    
    pillars = rating.pillar_jsonb
    contributions = {
        pillar: pillars[pillar] * PILLAR_WEIGHTS_GLOBAL[pillar]
        for pillar in pillars.keys()
    }
    
    return PillarBreakdownResponse(
        pillar_scores=pillars,
        pillar_weights=PILLAR_WEIGHTS_GLOBAL,
        pillar_contributions=contributions,
        composite_score=float(rating.afr_score),
        confidence_pct=int(rating.confidence_pct),
        methodology_version=rating.methodology_version
    )


@router.get("/history/{project_id}")
async def get_rating_history(
    project_id: int,
    limit: int = 10,
    db: AsyncSession = Depends(get_db)
):
    """Get rating history for a project showing score evolution"""
    
    rating_repo = RatingRepository(db)
    ratings = await rating_repo.get_ratings_for_project(project_id, limit)
    
    return {
        "project_id": project_id,
        "ratings_count": len(ratings),
        "ratings": [
            {
                "id": r.id,
                "afr_score": float(r.afr_score),
                "confidence_pct": int(r.confidence_pct),
                "methodology_version": r.methodology_version,
                "created_at": r.created_at.isoformat()
            }
            for r in ratings
        ]
    }


@router.get("/benchmark/{project_id}")
async def get_rating_benchmarks(
    project_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get benchmark data for rating comparison
    
    Returns sector median and country peer ranges for context.
    """
    
    # Get project details
    project_repo = ProjectRepository(db)
    project = await project_repo.get_by_id(project_id)
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # This would typically query the database for actual benchmark data
    # For now, returning representative values
    return {
        "project_id": project_id,
        "benchmarks": {
            "sector_median": 7.4,
            "sector_range": {"min": 6.2, "max": 8.9},
            "country_peer_median": 7.1,
            "country_peer_range": {"min": 6.8, "max": 8.2},
            "methodology_version": "1.0.0",
            "sample_size": {
                "sector": 45,
                "country": 23
            }
        }
    }


@router.post("/recompute/{project_id}")
async def recompute_rating(
    project_id: int,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Trigger rating recomputation for a project
    
    Used when underlying data changes (policy events, FX updates, etc.)
    """
    
    # Verify project exists
    project_repo = ProjectRepository(db)
    project = await project_repo.get_by_id(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Queue background recomputation
    background_tasks.add_task(recompute_project_rating, project_id, current_user.id)
    
    return {
        "message": "Rating recomputation queued",
        "project_id": project_id,
        "status": "pending"
    }


# Background tasks
async def update_project_score_cache(project_id: int, afr_score: float):
    """Update project's cached AFR score"""
    # Implementation would update project.afr_score field
    pass


async def recompute_project_rating(project_id: int, user_id: int):
    """Background task to recompute project rating with fresh data"""
    # Implementation would:
    # 1. Fetch latest market data
    # 2. Get current project state
    # 3. Compute new rating
    # 4. Store results
    # 5. Send notifications if significant change
    pass