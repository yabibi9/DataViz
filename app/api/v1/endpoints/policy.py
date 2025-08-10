"""
Policy event endpoints
"""
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.deps import get_current_active_user, require_analyst, get_policy_repository
from app.repositories.policy import PolicyRepository
from app.schemas.user import User
from app.schemas.common import PolicyEvent, PolicyEventCreate, SuccessResponse, PaginatedResponse

router = APIRouter()


@router.get("/", response_model=List[PolicyEvent])
async def list_policy_events(
    countries: Optional[List[str]] = Query(None),
    sectors: Optional[List[str]] = Query(None),
    impact_tags: Optional[List[str]] = Query(None),
    event_types: Optional[List[str]] = Query(None),
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    policy_repo: PolicyRepository = Depends(get_policy_repository),
):
    """List policy events with filtering"""
    
    events, total = await policy_repo.list_with_filters(
        countries=countries,
        sectors=sectors,
        impact_tags=impact_tags,
        event_types=event_types,
        date_from=date_from,
        date_to=date_to,
        page=page,
        page_size=page_size
    )
    
    return events


@router.post("/", response_model=PolicyEvent, status_code=status.HTTP_201_CREATED)
async def create_policy_event(
    event_create: PolicyEventCreate,
    current_user: User = Depends(require_analyst),
    policy_repo: PolicyRepository = Depends(get_policy_repository),
):
    """Create new policy event (ANALYST+ only)"""
    
    event = await policy_repo.create(event_create, current_user.id)
    return event


@router.get("/{event_id}", response_model=PolicyEvent)
async def get_policy_event(
    event_id: int,
    current_user: User = Depends(get_current_active_user),
    policy_repo: PolicyRepository = Depends(get_policy_repository),
):
    """Get policy event by ID"""
    
    event = await policy_repo.get_by_id(event_id)
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Policy event not found"
        )
    
    return event