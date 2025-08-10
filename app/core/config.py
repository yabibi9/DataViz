"""
Configuration settings for AfroRisk Solutions API
"""
import os
from typing import List, Optional
from pydantic import BaseModel, validator
from decouple import config


class Settings(BaseModel):
    """Application settings"""
    
    # Application
    PROJECT_NAME: str = "AfroRisk Solutions API"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = config("ENVIRONMENT", default="development")
    DEBUG: bool = config("DEBUG", default=True, cast=bool)
    
    # Database
    DATABASE_URL: str = config("DATABASE_URL")
    
    # Redis
    REDIS_URL: str = config("REDIS_URL", default="redis://localhost:6379/0")
    
    # Security
    SECRET_KEY: str = config("SECRET_KEY", default="your-super-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = config("ACCESS_TOKEN_EXPIRE_MINUTES", default=30, cast=int)
    REFRESH_TOKEN_EXPIRE_DAYS: int = config("REFRESH_TOKEN_EXPIRE_DAYS", default=7, cast=int)
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = config(
        "BACKEND_CORS_ORIGINS", 
        default="http://localhost:3000,http://localhost:5000,https://localhost:3000,https://localhost:5000",
        cast=lambda v: [i.strip() for i in v.split(',')]
    )
    
    # Rate Limiting
    RATE_LIMIT_REQUESTS_PER_MINUTE: int = config("RATE_LIMIT_REQUESTS_PER_MINUTE", default=100, cast=int)
    
    # Cache TTL (seconds)
    CACHE_PROJECT_LIST_TTL: int = config("CACHE_PROJECT_LIST_TTL", default=60, cast=int)
    CACHE_PROJECT_DETAIL_TTL: int = config("CACHE_PROJECT_DETAIL_TTL", default=300, cast=int)
    CACHE_RATING_TTL: int = config("CACHE_RATING_TTL", default=300, cast=int)
    
    # AfroRisk Scoring Weights
    AFRORISK_WEIGHTS: dict = {
        "country": config("WEIGHT_COUNTRY", default=0.20, cast=float),
        "policy": config("WEIGHT_POLICY", default=0.15, cast=float),
        "market": config("WEIGHT_MARKET", default=0.10, cast=float),
        "technical": config("WEIGHT_TECHNICAL", default=0.15, cast=float),
        "counterparty": config("WEIGHT_COUNTERPARTY", default=0.15, cast=float),
        "financial": config("WEIGHT_FINANCIAL", default=0.10, cast=float),
        "fx": config("WEIGHT_FX", default=0.10, cast=float),
        "esg": config("WEIGHT_ESG", default=0.05, cast=float),
    }
    
    # File Storage (S3-compatible)
    AWS_ACCESS_KEY_ID: Optional[str] = config("AWS_ACCESS_KEY_ID", default=None)
    AWS_SECRET_ACCESS_KEY: Optional[str] = config("AWS_SECRET_ACCESS_KEY", default=None)
    AWS_REGION: str = config("AWS_REGION", default="us-east-1")
    S3_BUCKET_NAME: str = config("S3_BUCKET_NAME", default="afrorisk-documents")
    
    # External Data Sources
    ENABLE_EXTERNAL_DATA: bool = config("ENABLE_EXTERNAL_DATA", default=False, cast=bool)
    WORLD_BANK_API_KEY: Optional[str] = config("WORLD_BANK_API_KEY", default=None)
    IMF_API_KEY: Optional[str] = config("IMF_API_KEY", default=None)
    
    # Pagination defaults
    DEFAULT_PAGE_SIZE: int = config("DEFAULT_PAGE_SIZE", default=20, cast=int)
    MAX_PAGE_SIZE: int = config("MAX_PAGE_SIZE", default=100, cast=int)
    
    @validator("AFRORISK_WEIGHTS")
    def validate_weights_sum_to_one(cls, v):
        """Ensure AfroRisk weights sum to 1.0"""
        total = sum(v.values())
        if abs(total - 1.0) > 0.01:  # Allow small floating point errors
            raise ValueError(f"AfroRisk weights must sum to 1.0, got {total}")
        return v
    
    class Config:
        case_sensitive = True
        env_file = ".env"


# Global settings instance
settings = Settings()