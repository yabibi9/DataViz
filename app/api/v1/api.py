"""
Main API router for v1 endpoints
"""
from fastapi import APIRouter

from app.api.v1.endpoints import auth, projects, ratings, policy, verifications, saved_views, exports, hedge
from app.api.v1.endpoints.scoring_demo import router as scoring_demo_router

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(ratings.router, prefix="/ratings", tags=["ratings"])
api_router.include_router(policy.router, prefix="/policy-events", tags=["policy"])
api_router.include_router(verifications.router, prefix="/verifications", tags=["verifications"])
api_router.include_router(saved_views.router, prefix="/views", tags=["saved-views"])
api_router.include_router(exports.router, prefix="/exports", tags=["exports"])
api_router.include_router(hedge.router, prefix="/hedge", tags=["hedge"])
api_router.include_router(scoring_demo_router)