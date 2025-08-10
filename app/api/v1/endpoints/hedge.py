"""
Hedge quote endpoints
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status

from app.deps import get_current_active_user
from app.schemas.user import User
from app.schemas.common import HedgeQuote, SuccessResponse

router = APIRouter()


@router.get("/{project_id}", response_model=List[HedgeQuote])
async def get_hedge_quotes(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
):
    """Get latest hedge quotes for a project"""
    # TODO: Implement hedge quote repository
    return []


@router.post("/rfq", response_model=SuccessResponse)
async def request_hedge_quote(
    project_id: int,
    ccy_pair: str,
    tenor_months: int,
    notional_amount: float,
    current_user: User = Depends(get_current_active_user),
):
    """Request for hedge quote (queued to partners)"""
    # TODO: Implement RFQ queuing system
    return SuccessResponse(message="Hedge quote request submitted")