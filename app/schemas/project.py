"""
Project Pydantic schemas
"""
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
from pydantic import BaseModel, validator


class ProjectFlagBase(BaseModel):
    data_vetted: bool = False
    hedge_available: bool = False
    permits_in_hand: bool = False
    blended_finance_fit: bool = False
    carbon_credits: bool = False
    dfi_backing: bool = False


class ProjectFlag(ProjectFlagBase):
    project_id: int
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ProjectBase(BaseModel):
    title: str
    summary: str
    description: Optional[str] = None
    country: str
    sector: str
    stage: str
    currency: str
    ticket_usd: Decimal
    timeline_months: int
    irr_min: Optional[Decimal] = None
    irr_max: Optional[Decimal] = None
    risk_level: str
    readiness_pct: Decimal
    location: Optional[str] = None
    project_size_mw: Optional[Decimal] = None
    expected_return: Optional[Decimal] = None
    debt_equity_ratio: Optional[Decimal] = None
    construction_start: Optional[datetime] = None
    commercial_operation: Optional[datetime] = None
    
    @validator('country')
    def validate_country(cls, v):
        # Add country code validation here if needed
        if len(v) != 3:
            raise ValueError('Country must be 3-letter ISO code')
        return v.upper()
    
    @validator('risk_level')
    def validate_risk_level(cls, v):
        allowed_levels = ['low', 'medium', 'high']
        if v.lower() not in allowed_levels:
            raise ValueError(f'Risk level must be one of: {allowed_levels}')
        return v.lower()
    
    @validator('stage')
    def validate_stage(cls, v):
        allowed_stages = ['development', 'construction', 'operational', 'planning']
        if v.lower() not in allowed_stages:
            raise ValueError(f'Stage must be one of: {allowed_stages}')
        return v.lower()
    
    @validator('readiness_pct')
    def validate_readiness(cls, v):
        if not 0 <= v <= 100:
            raise ValueError('Readiness percentage must be between 0 and 100')
        return v


class ProjectCreate(ProjectBase):
    owner_org_id: int
    is_published: bool = False
    project_flags: Optional[ProjectFlagBase] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    summary: Optional[str] = None
    description: Optional[str] = None
    country: Optional[str] = None
    sector: Optional[str] = None
    stage: Optional[str] = None
    currency: Optional[str] = None
    ticket_usd: Optional[Decimal] = None
    timeline_months: Optional[int] = None
    irr_min: Optional[Decimal] = None
    irr_max: Optional[Decimal] = None
    risk_level: Optional[str] = None
    readiness_pct: Optional[Decimal] = None
    is_published: Optional[bool] = None
    location: Optional[str] = None
    project_size_mw: Optional[Decimal] = None
    expected_return: Optional[Decimal] = None
    debt_equity_ratio: Optional[Decimal] = None
    construction_start: Optional[datetime] = None
    commercial_operation: Optional[datetime] = None
    
    @validator('risk_level')
    def validate_risk_level(cls, v):
        if v is not None:
            allowed_levels = ['low', 'medium', 'high']
            if v.lower() not in allowed_levels:
                raise ValueError(f'Risk level must be one of: {allowed_levels}')
        return v.lower() if v else v
    
    @validator('readiness_pct')
    def validate_readiness(cls, v):
        if v is not None and not 0 <= v <= 100:
            raise ValueError('Readiness percentage must be between 0 and 100')
        return v


class Project(ProjectBase):
    id: int
    slug: str
    owner_org_id: int
    is_published: bool
    is_vetted: bool
    created_at: datetime
    updated_at: datetime
    project_flags: Optional[ProjectFlag] = None
    
    class Config:
        from_attributes = True


class ProjectWithRating(Project):
    """Project with latest AfroRisk rating"""
    afr_score: Optional[Decimal] = None
    confidence_pct: Optional[Decimal] = None
    rating_date: Optional[datetime] = None


class ProjectListResponse(BaseModel):
    """Response for project list endpoints"""
    projects: List[ProjectWithRating]
    total: int
    page: int
    page_size: int
    has_next: bool


class ProjectFilters(BaseModel):
    """Filters for project search"""
    q: Optional[str] = None  # Full-text search
    country: Optional[List[str]] = None
    sector: Optional[List[str]] = None
    status: Optional[List[str]] = None  # published, vetted
    risk_level: Optional[List[str]] = None
    readiness_min: Optional[int] = None
    irr_min: Optional[Decimal] = None
    ticket_min: Optional[Decimal] = None
    ticket_max: Optional[Decimal] = None
    timeline_max: Optional[int] = None
    hedge_available: Optional[bool] = None
    blended_fit: Optional[bool] = None
    sort: Optional[str] = "latest"
    page: int = 1
    page_size: int = 20
    
    @validator('sort')
    def validate_sort(cls, v):
        allowed_sorts = ['latest', 'readiness_desc', 'risk_asc', 'ticket_desc', 'afr_score_desc']
        if v not in allowed_sorts:
            raise ValueError(f'Sort must be one of: {allowed_sorts}')
        return v