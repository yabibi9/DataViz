"""
Rating Pydantic schemas
"""
from datetime import datetime
from typing import Optional, Dict, Any
from decimal import Decimal
from pydantic import BaseModel, validator


class RatingBase(BaseModel):
    afr_score: Decimal
    confidence_pct: Decimal
    methodology_version: str = "1.0.0"
    pillar_jsonb: Dict[str, float]
    calculation_notes: Optional[str] = None
    
    @validator('afr_score')
    def validate_afr_score(cls, v):
        if not 0 <= v <= 100:
            raise ValueError('AfroRisk score must be between 0 and 100')
        return v
    
    @validator('confidence_pct')
    def validate_confidence(cls, v):
        if not 0 <= v <= 100:
            raise ValueError('Confidence percentage must be between 0 and 100')
        return v
    
    @validator('pillar_jsonb')
    def validate_pillars(cls, v):
        required_pillars = ['country', 'policy', 'market', 'technical', 'counterparty', 'financial', 'fx', 'esg']
        
        if not all(pillar in v for pillar in required_pillars):
            raise ValueError(f'All pillars required: {required_pillars}')
        
        for pillar, score in v.items():
            if not 0 <= score <= 100:
                raise ValueError(f'Pillar score for {pillar} must be between 0 and 100')
        
        return v


class RatingCreate(RatingBase):
    project_id: int
    data_sources: Optional[Dict[str, Any]] = None


class Rating(RatingBase):
    id: int
    project_id: int
    created_at: datetime
    data_sources: Optional[Dict[str, Any]] = None
    last_verified_at: Optional[datetime] = None
    verifier_id: Optional[int] = None
    
    class Config:
        from_attributes = True


class RatingRecompute(BaseModel):
    """Request to recompute project rating"""
    force: bool = False
    notes: Optional[str] = None


class PillarBreakdown(BaseModel):
    """Individual pillar scores with explanations"""
    country: float
    policy: float
    market: float
    technical: float
    counterparty: float
    financial: float
    fx: float
    esg: float
    
    # Optional explanations for each pillar
    explanations: Optional[Dict[str, str]] = None