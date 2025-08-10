"""
Rating endpoints
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, status

from app.deps import (
    get_current_active_user,
    require_analyst,
    get_rating_repository,
    get_project_repository,
    audit_context
)
from app.repositories.rating import RatingRepository
from app.repositories.project import ProjectRepository
from app.schemas.user import User
from app.schemas.rating import Rating, RatingRecompute
from app.schemas.common import SuccessResponse
from app.services.scoring import AfroRiskScoringService

router = APIRouter()


@router.get("/{project_id}/latest", response_model=Rating)
async def get_latest_rating(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    rating_repo: RatingRepository = Depends(get_rating_repository),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """Get latest AfroRisk rating for a project"""
    
    # Check if user can access this project
    project = await project_repo.get_by_id(
        project_id=project_id,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Get latest rating
    rating = await rating_repo.get_latest_by_project(project_id)
    
    if not rating:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No rating found for this project"
        )
    
    return rating


@router.get("/{project_id}/history", response_model=List[Rating])
async def get_rating_history(
    project_id: int,
    limit: int = 10,
    current_user: User = Depends(get_current_active_user),
    rating_repo: RatingRepository = Depends(get_rating_repository),
    project_repo: ProjectRepository = Depends(get_project_repository),
):
    """Get rating history for a project"""
    
    # Check if user can access this project
    project = await project_repo.get_by_id(
        project_id=project_id,
        user_role=current_user.role,
        user_org_id=current_user.org_id
    )
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    ratings = await rating_repo.get_history_by_project(project_id, limit)
    return ratings


@router.post("/recompute/{project_id}", response_model=SuccessResponse)
async def recompute_rating(
    project_id: int,
    recompute_request: RatingRecompute,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_analyst),
    project_repo: ProjectRepository = Depends(get_project_repository),
    audit: dict = Depends(audit_context)
):
    """
    Trigger rating recomputation for a project
    
    **Access:** ANALYST, ADMIN
    
    **Process:** Queued as background job for async processing
    """
    
    # Check if project exists and user can access it
    project = await project_repo.get_by_id(project_id)
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # Queue background job for rating computation
    background_tasks.add_task(
        _recompute_rating_task,
        project_id,
        current_user.id,
        recompute_request.force,
        recompute_request.notes
    )
    
    return SuccessResponse(
        message="Rating recomputation queued",
        data={"project_id": project_id, "force": recompute_request.force}
    )


async def _recompute_rating_task(
    project_id: int, 
    verifier_id: int, 
    force: bool, 
    notes: str
):
    """Background task to recompute project rating"""
    
    try:
        # Initialize services
        scoring_service = AfroRiskScoringService()
        
        # Get project data
        from app.db.database import AsyncSessionLocal
        async with AsyncSessionLocal() as db:
            project_repo = ProjectRepository(db)
            rating_repo = RatingRepository(db)
            
            project = await project_repo.get_by_id(project_id)
            if not project:
                return
            
            # Check if we should recompute (unless forced)
            if not force:
                existing_rating = await rating_repo.get_latest_by_project(project_id)
                if existing_rating:
                    # Only recompute if older than 24 hours
                    from datetime import datetime, timedelta
                    if existing_rating.created_at > datetime.utcnow() - timedelta(hours=24):
                        return
            
            # Prepare data for scoring
            project_data = {
                'country': project.country,
                'sector': project.sector,
                'stage': project.stage,
                'readiness_pct': float(project.readiness_pct),
                'currency': project.currency,
                'irr_min': float(project.irr_min or 0),
                'irr_max': float(project.irr_max or 0),
                'debt_equity_ratio': float(project.debt_equity_ratio or 70),
                'created_at': project.created_at,
                'is_vetted': project.is_vetted,
                'data_vetted': project.project_flags.data_vetted if project.project_flags else False,
                'hedge_available': project.project_flags.hedge_available if project.project_flags else False,
            }
            
            # Mock external data for MVP (replace with real API calls)
            country_stats = await _get_country_stats(project.country)
            policy_score = await _get_policy_score(project.country, project.sector)
            counterparty_score = 70.0  # Default score
            fx_stats = await _get_fx_stats(project.currency)
            esg_inputs = await _get_esg_data(project.sector)
            
            # Calculate rating
            afr_score, confidence_pct, pillars = await scoring_service.calculate_score(
                project_data=project_data,
                country_stats=country_stats,
                policy_score=policy_score,
                counterparty_score=counterparty_score,
                fx_stats=fx_stats,
                esg_inputs=esg_inputs
            )
            
            # Create new rating
            from app.schemas.rating import RatingCreate
            rating_create = RatingCreate(
                project_id=project_id,
                afr_score=afr_score,
                confidence_pct=confidence_pct,
                pillar_jsonb=pillars,
                data_sources={
                    "country_stats": "simulated",
                    "policy_score": "simulated", 
                    "fx_stats": "simulated",
                    "esg_inputs": "simulated"
                },
                calculation_notes=notes
            )
            
            await rating_repo.create(rating_create, verifier_id)
            
    except Exception as e:
        # Log error
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Error recomputing rating for project {project_id}: {e}")


async def _get_country_stats(country: str) -> dict:
    """Get country macroeconomic statistics (mock implementation)"""
    # In production, this would call real APIs like World Bank, IMF
    country_defaults = {
        'KEN': {'gdp_growth': 5.2, 'inflation_rate': 4.8, 'political_stability': 0.2, 'governance_score': 65, 'sovereign_rating': 'B'},
        'GHA': {'gdp_growth': 4.8, 'inflation_rate': 7.5, 'political_stability': 0.5, 'governance_score': 70, 'sovereign_rating': 'B'},
        'NGA': {'gdp_growth': 3.2, 'inflation_rate': 12.0, 'political_stability': -1.2, 'governance_score': 45, 'sovereign_rating': 'B-'},
        'ZAF': {'gdp_growth': 2.1, 'inflation_rate': 4.2, 'political_stability': -0.3, 'governance_score': 75, 'sovereign_rating': 'BB'},
        'ETH': {'gdp_growth': 6.5, 'inflation_rate': 15.0, 'political_stability': -1.8, 'governance_score': 35, 'sovereign_rating': 'CCC'},
    }
    return country_defaults.get(country, {'gdp_growth': 3.0, 'inflation_rate': 8.0, 'political_stability': 0.0, 'governance_score': 60, 'sovereign_rating': 'B'})


async def _get_policy_score(country: str, sector: str) -> float:
    """Get policy environment score (mock implementation)"""
    # Renewable energy generally has better policy support
    sector_bonus = 10 if sector == 'renewable_energy' else 0
    
    country_base_scores = {
        'KEN': 75, 'GHA': 70, 'NGA': 60, 'ZAF': 80, 'ETH': 55
    }
    
    base_score = country_base_scores.get(country, 65)
    return min(100, base_score + sector_bonus)


async def _get_fx_stats(currency: str) -> dict:
    """Get FX risk statistics (mock implementation)"""
    if currency == 'USD':
        return {'volatility': 0, 'correlation_usd': 1.0}
    
    fx_stats = {
        'KES': {'volatility': 12.5, 'correlation_usd': 0.4},
        'GHS': {'volatility': 15.2, 'correlation_usd': 0.3},
        'NGN': {'volatility': 22.0, 'correlation_usd': 0.2},
        'ZAR': {'volatility': 18.5, 'correlation_usd': 0.6},
        'ETB': {'volatility': 8.5, 'correlation_usd': 0.3},
    }
    
    return fx_stats.get(currency, {'volatility': 15.0, 'correlation_usd': 0.4})


async def _get_esg_data(sector: str) -> dict:
    """Get ESG scoring data (mock implementation)"""
    sector_esg_scores = {
        'renewable_energy': {'environmental_score': 90, 'social_score': 80, 'governance_score': 75},
        'infrastructure': {'environmental_score': 65, 'social_score': 75, 'governance_score': 70},
        'agriculture': {'environmental_score': 70, 'social_score': 85, 'governance_score': 65},
        'technology': {'environmental_score': 75, 'social_score': 70, 'governance_score': 80},
    }
    
    return sector_esg_scores.get(sector, {'environmental_score': 70, 'social_score': 70, 'governance_score': 70})