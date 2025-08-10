"""
Common Pydantic schemas
"""
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel


class Message(BaseModel):
    """Generic message response"""
    message: str
    detail: Optional[str] = None


class ErrorResponse(BaseModel):
    """Error response schema"""
    detail: str
    error_code: Optional[str] = None
    timestamp: datetime = datetime.utcnow()


class SuccessResponse(BaseModel):
    """Success response schema"""
    success: bool = True
    message: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


class PaginatedResponse(BaseModel):
    """Base paginated response"""
    total: int
    page: int
    page_size: int
    has_next: bool
    has_prev: bool


class ExportRequest(BaseModel):
    """Export request parameters"""
    format: str = "csv"  # csv, xlsx, pdf
    filters: Optional[Dict[str, Any]] = None
    include_fields: Optional[List[str]] = None
    
    class Config:
        schema_extra = {
            "example": {
                "format": "xlsx",
                "filters": {
                    "country": ["KEN", "GHA"],
                    "sector": ["renewable_energy"]
                },
                "include_fields": ["title", "country", "sector", "afr_score", "readiness_pct"]
            }
        }


class PolicyEventBase(BaseModel):
    country: str
    sector: str
    event_type: str
    title: str
    description: str
    date_effective: datetime
    impact_tag: str
    source_url: Optional[str] = None
    confidence_score: Optional[int] = None
    affected_projects: Optional[str] = None


class PolicyEventCreate(PolicyEventBase):
    pass


class PolicyEvent(PolicyEventBase):
    id: int
    verifier_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class VerificationBase(BaseModel):
    field: str
    status: str = "pending"
    evidence_url: Optional[str] = None
    notes: Optional[str] = None
    verification_method: Optional[str] = None
    confidence_level: Optional[int] = None


class VerificationCreate(VerificationBase):
    project_id: int


class Verification(VerificationBase):
    id: int
    project_id: int
    verifier_id: int
    verified_at: Optional[datetime] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class SavedViewBase(BaseModel):
    name: str
    description: Optional[str] = None
    filters_jsonb: Dict[str, Any]
    sort_by: str = "latest"
    is_public: int = 0


class SavedViewCreate(SavedViewBase):
    pass


class SavedView(SavedViewBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    use_count: int
    last_used: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class HedgeQuoteBase(BaseModel):
    ccy_pair: str
    tenor_months: int
    instrument: str
    price_bps: float
    provider: str
    expires_at: datetime
    notional_amount: Optional[float] = None
    margin_requirement: Optional[float] = None
    credit_rating_required: Optional[str] = None


class HedgeQuoteCreate(HedgeQuoteBase):
    project_id: int


class HedgeQuote(HedgeQuoteBase):
    id: int
    project_id: int
    quoted_at: datetime
    
    class Config:
        from_attributes = True