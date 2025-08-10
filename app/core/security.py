"""
Security utilities for authentication and authorization
"""
from datetime import datetime, timedelta
from typing import Any, Optional, Union

import jwt
from jwt.exceptions import InvalidTokenError
from passlib.context import CryptContext
from fastapi import HTTPException, status

from app.core.config import settings


# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class SecurityError(HTTPException):
    """Base security exception"""
    pass


class AuthenticationError(SecurityError):
    """Authentication failed exception"""
    def __init__(self, detail: str = "Could not validate credentials"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            headers={"WWW-Authenticate": "Bearer"},
        )


class AuthorizationError(SecurityError):
    """Authorization failed exception"""
    def __init__(self, detail: str = "Not enough permissions"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
        )


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire, "type": "access"})
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    
    return encoded_jwt


def create_refresh_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT refresh token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    
    to_encode.update({"exp": expire, "type": "refresh"})
    
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.SECRET_KEY, 
        algorithm=settings.ALGORITHM
    )
    
    return encoded_jwt


def verify_token(token: str, token_type: str = "access") -> dict:
    """Verify and decode JWT token"""
    try:
        payload = jwt.decode(
            token, 
            settings.SECRET_KEY, 
            algorithms=[settings.ALGORITHM]
        )
        
        # Check token type
        if payload.get("type") != token_type:
            raise AuthenticationError("Invalid token type")
        
        # Check if token has required claims
        user_id: int = payload.get("sub")
        if user_id is None:
            raise AuthenticationError("Token missing user ID")
        
        return payload
        
    except InvalidTokenError:
        raise AuthenticationError("Invalid token")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash password"""
    return pwd_context.hash(password)


def check_permissions(user_role: str, required_roles: list) -> bool:
    """Check if user role has required permissions"""
    role_hierarchy = {
        "ADMIN": 4,
        "ANALYST": 3,
        "DEVELOPER": 2,
        "INVESTOR": 1,
    }
    
    user_level = role_hierarchy.get(user_role, 0)
    required_level = min(role_hierarchy.get(role, 5) for role in required_roles)
    
    return user_level >= required_level


def validate_project_ownership(user_org_id: int, project_owner_org_id: int, user_role: str) -> bool:
    """Validate if user can access/modify project"""
    # Admin can access all projects
    if user_role == "ADMIN":
        return True
    
    # Analysts can access all projects for verification
    if user_role == "ANALYST":
        return True
    
    # Developers can only access their own organization's projects
    if user_role == "DEVELOPER":
        return user_org_id == project_owner_org_id
    
    # Investors can only read published and vetted projects (handled in repository layer)
    return False