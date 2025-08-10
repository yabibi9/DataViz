"""
Saved views endpoints
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from app.deps import get_current_active_user
from app.schemas.user import User
from app.schemas.common import SavedView, SavedViewCreate, SuccessResponse

router = APIRouter()


@router.get("/", response_model=List[SavedView])
async def list_saved_views(
    current_user: User = Depends(get_current_active_user),
):
    """List user's saved views"""
    # TODO: Implement saved views repository
    return []


@router.post("/", response_model=SavedView, status_code=status.HTTP_201_CREATED)
async def create_saved_view(
    view_create: SavedViewCreate,
    current_user: User = Depends(get_current_active_user),
):
    """Create new saved view"""
    # TODO: Implement saved view creation
    pass


@router.delete("/{view_id}", response_model=SuccessResponse)
async def delete_saved_view(
    view_id: int,
    current_user: User = Depends(get_current_active_user),
):
    """Delete saved view"""
    # TODO: Implement saved view deletion
    return SuccessResponse(message="Saved view deleted")