"""
FastAPI dependency injection
"""
from typing import Optional, Generator
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.database import get_db
from app.core.security import verify_token, AuthenticationError, check_permissions
from app.repositories.user import UserRepository
from app.schemas.user import User

# Security scheme
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """Get current authenticated user"""
    try:
        # Verify token and extract payload
        payload = verify_token(credentials.credentials, "access")
        user_id: int = payload.get("sub")
        
        if user_id is None:
            raise AuthenticationError()
            
    except AuthenticationError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Get user from database
    user_repo = UserRepository(db)
    user = await user_repo.get_by_id(user_id)
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )
    
    return user


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Get current active user"""
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user


def require_roles(required_roles: list):
    """Dependency factory for role-based authorization"""
    def role_checker(current_user: User = Depends(get_current_active_user)):
        if not check_permissions(current_user.role, required_roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
        return current_user
    return role_checker


# Common role dependencies
require_admin = require_roles(["ADMIN"])
require_analyst = require_roles(["ANALYST", "ADMIN"])
require_developer = require_roles(["DEVELOPER", "ANALYST", "ADMIN"])
require_investor = require_roles(["INVESTOR", "DEVELOPER", "ANALYST", "ADMIN"])


async def get_user_repository(db: AsyncSession = Depends(get_db)) -> UserRepository:
    """Get user repository instance"""
    return UserRepository(db)


async def get_project_repository(db: AsyncSession = Depends(get_db)):
    """Get project repository instance"""
    from app.repositories.project import ProjectRepository
    return ProjectRepository(db)


async def get_rating_repository(db: AsyncSession = Depends(get_db)):
    """Get rating repository instance"""
    from app.repositories.rating import RatingRepository
    return RatingRepository(db)


async def get_policy_repository(db: AsyncSession = Depends(get_db)):
    """Get policy repository instance"""
    from app.repositories.policy import PolicyRepository
    return PolicyRepository(db)


async def validate_pagination(page: int = 1, page_size: int = 20) -> dict:
    """Validate and return pagination parameters"""
    if page < 1:
        raise HTTPException(status_code=400, detail="Page must be >= 1")
    if page_size < 1 or page_size > 100:
        raise HTTPException(status_code=400, detail="Page size must be between 1 and 100")
    
    return {"page": page, "page_size": page_size, "offset": (page - 1) * page_size}


def get_client_ip(request: Request) -> str:
    """Extract client IP address from request"""
    # Check for X-Forwarded-For header (proxy/load balancer)
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # Take the first IP in case of multiple proxies
        return forwarded_for.split(",")[0].strip()
    
    # Check for X-Real-IP header
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip
    
    # Fall back to direct connection IP
    return request.client.host if request.client else "unknown"


def get_user_agent(request: Request) -> str:
    """Extract user agent from request"""
    return request.headers.get("User-Agent", "unknown")


async def audit_context(
    request: Request,
    current_user: User = Depends(get_current_active_user)
) -> dict:
    """Create audit context for logging changes"""
    return {
        "actor_id": current_user.id,
        "ip_address": get_client_ip(request),
        "user_agent": get_user_agent(request),
        "request_id": request.headers.get("X-Request-ID", "unknown")
    }