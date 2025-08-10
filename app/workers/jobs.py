"""
Background job definitions for AfroRisk Solutions
"""
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Any

from app.db.database import AsyncSessionLocal
from app.repositories.project import ProjectRepository
from app.repositories.rating import RatingRepository
from app.services.scoring import AfroRiskScoringService
from app.schemas.rating import RatingCreate

logger = logging.getLogger(__name__)


async def recompute_project_rating(
    project_id: int,
    verifier_id: int,
    force: bool = False,
    notes: str = None
) -> Dict[str, Any]:
    """
    Background job to recompute project rating
    
    Args:
        project_id: Project to recompute rating for
        verifier_id: User ID of the verifier
        force: Force recomputation even if recent rating exists
        notes: Additional notes for the rating
        
    Returns:
        Dict with job results
    """
    
    job_result = {
        "project_id": project_id,
        "success": False,
        "error": None,
        "rating_id": None,
        "afr_score": None,
        "started_at": datetime.utcnow(),
        "completed_at": None
    }
    
    try:
        logger.info(f"Starting rating recomputation for project {project_id}")
        
        async with AsyncSessionLocal() as db:
            project_repo = ProjectRepository(db)
            rating_repo = RatingRepository(db)
            scoring_service = AfroRiskScoringService()
            
            # Get project
            project = await project_repo.get_by_id(project_id)
            if not project:
                job_result["error"] = "Project not found"
                return job_result
            
            # Check if recomputation is needed (unless forced)
            if not force:
                existing_rating = await rating_repo.get_latest_by_project(project_id)
                if existing_rating:
                    # Only recompute if older than 24 hours
                    if existing_rating.created_at > datetime.utcnow() - timedelta(hours=24):
                        job_result["error"] = "Recent rating exists, use force=True to override"
                        return job_result
            
            # Prepare project data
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
            
            # Get external data (in production, these would be real API calls)
            country_stats = await get_country_macroeconomic_data(project.country)
            policy_score = await get_policy_environment_score(project.country, project.sector)
            counterparty_score = await get_counterparty_creditworthiness(project.owner_org_id)
            fx_stats = await get_fx_risk_metrics(project.currency)
            esg_inputs = await get_esg_assessment_data(project.sector, project.country)
            
            # Calculate new rating
            afr_score, confidence_pct, pillars = await scoring_service.calculate_score(
                project_data=project_data,
                country_stats=country_stats,
                policy_score=policy_score,
                counterparty_score=counterparty_score,
                fx_stats=fx_stats,
                esg_inputs=esg_inputs
            )
            
            # Create rating record
            rating_create = RatingCreate(
                project_id=project_id,
                afr_score=afr_score,
                confidence_pct=confidence_pct,
                pillar_jsonb=pillars,
                data_sources={
                    "country_stats": "simulated_api",
                    "policy_score": "internal_analysis", 
                    "counterparty_score": "credit_rating_agencies",
                    "fx_stats": "market_data_providers",
                    "esg_inputs": "esg_rating_providers"
                },
                calculation_notes=notes or "Automated rating recomputation"
            )
            
            new_rating = await rating_repo.create(rating_create, verifier_id)
            
            job_result.update({
                "success": True,
                "rating_id": new_rating.id,
                "afr_score": float(new_rating.afr_score),
                "confidence_pct": float(new_rating.confidence_pct),
                "pillars": pillars
            })
            
            logger.info(f"Successfully computed rating {new_rating.afr_score} for project {project_id}")
            
    except Exception as e:
        logger.error(f"Error recomputing rating for project {project_id}: {e}")
        job_result["error"] = str(e)
    
    finally:
        job_result["completed_at"] = datetime.utcnow()
    
    return job_result


async def batch_rating_update(project_ids: List[int], verifier_id: int) -> List[Dict[str, Any]]:
    """
    Batch update ratings for multiple projects
    
    Args:
        project_ids: List of project IDs to update
        verifier_id: User ID of the verifier
        
    Returns:
        List of job results for each project
    """
    
    logger.info(f"Starting batch rating update for {len(project_ids)} projects")
    results = []
    
    for project_id in project_ids:
        try:
            result = await recompute_project_rating(project_id, verifier_id, force=True)
            results.append(result)
        except Exception as e:
            logger.error(f"Error in batch update for project {project_id}: {e}")
            results.append({
                "project_id": project_id,
                "success": False,
                "error": str(e)
            })
    
    successful = sum(1 for r in results if r["success"])
    logger.info(f"Batch rating update completed: {successful}/{len(project_ids)} successful")
    
    return results


# Mock external data functions (replace with real API calls in production)
async def get_country_macroeconomic_data(country_code: str) -> Dict[str, float]:
    """Get macroeconomic indicators from external APIs"""
    # In production: World Bank API, IMF API, etc.
    mock_data = {
        'KEN': {'gdp_growth': 5.2, 'inflation_rate': 4.8, 'political_stability': 0.2, 'governance_score': 65, 'sovereign_rating': 'B'},
        'GHA': {'gdp_growth': 4.8, 'inflation_rate': 7.5, 'political_stability': 0.5, 'governance_score': 70, 'sovereign_rating': 'B'},
        'NGA': {'gdp_growth': 3.2, 'inflation_rate': 12.0, 'political_stability': -1.2, 'governance_score': 45, 'sovereign_rating': 'B-'},
        'ZAF': {'gdp_growth': 2.1, 'inflation_rate': 4.2, 'political_stability': -0.3, 'governance_score': 75, 'sovereign_rating': 'BB'},
        'ETH': {'gdp_growth': 6.5, 'inflation_rate': 15.0, 'political_stability': -1.8, 'governance_score': 35, 'sovereign_rating': 'CCC'},
    }
    return mock_data.get(country_code, {'gdp_growth': 3.0, 'inflation_rate': 8.0, 'political_stability': 0.0, 'governance_score': 60, 'sovereign_rating': 'B'})


async def get_policy_environment_score(country_code: str, sector: str) -> float:
    """Get policy environment score"""
    # In production: Policy tracking databases, regulatory APIs
    base_scores = {'KEN': 75, 'GHA': 70, 'NGA': 60, 'ZAF': 80, 'ETH': 55}
    sector_bonus = 10 if sector == 'renewable_energy' else 0
    return min(100, base_scores.get(country_code, 65) + sector_bonus)


async def get_counterparty_creditworthiness(org_id: int) -> float:
    """Get counterparty credit score"""
    # In production: Credit rating agencies, financial databases
    # Mock based on organization type and history
    return 70.0  # Default score


async def get_fx_risk_metrics(currency: str) -> Dict[str, float]:
    """Get FX risk statistics"""
    # In production: Bloomberg API, Reuters, etc.
    if currency == 'USD':
        return {'volatility': 0, 'correlation_usd': 1.0}
    
    fx_data = {
        'KES': {'volatility': 12.5, 'correlation_usd': 0.4},
        'GHS': {'volatility': 15.2, 'correlation_usd': 0.3},
        'NGN': {'volatility': 22.0, 'correlation_usd': 0.2},
        'ZAR': {'volatility': 18.5, 'correlation_usd': 0.6},
        'ETB': {'volatility': 8.5, 'correlation_usd': 0.3},
    }
    return fx_data.get(currency, {'volatility': 15.0, 'correlation_usd': 0.4})


async def get_esg_assessment_data(sector: str, country: str) -> Dict[str, float]:
    """Get ESG assessment data"""
    # In production: MSCI ESG, Sustainalytics, etc.
    sector_scores = {
        'renewable_energy': {'environmental_score': 90, 'social_score': 80, 'governance_score': 75},
        'agriculture': {'environmental_score': 70, 'social_score': 85, 'governance_score': 65},
        'technology': {'environmental_score': 75, 'social_score': 70, 'governance_score': 80},
        'infrastructure': {'environmental_score': 65, 'social_score': 75, 'governance_score': 70},
    }
    return sector_scores.get(sector, {'environmental_score': 70, 'social_score': 70, 'governance_score': 70})