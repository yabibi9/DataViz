"""
User repository for database operations
"""
from typing import Optional, List
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.user import User, Organization
from app.schemas.user import UserCreate, UserUpdate
from app.core.security import get_password_hash


class UserRepository:
    """Repository for user database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_by_id(self, user_id: int) -> Optional[User]:
        """Get user by ID with organization"""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.organization))
            .where(User.id == user_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email with organization"""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.organization))
            .where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def create(self, user_create: UserCreate) -> User:
        """Create new user"""
        hashed_password = get_password_hash(user_create.password)
        
        db_user = User(
            email=user_create.email,
            hashed_password=hashed_password,
            role=user_create.role,
            org_id=user_create.org_id,
            first_name=user_create.first_name,
            last_name=user_create.last_name,
        )
        
        self.db.add(db_user)
        await self.db.commit()
        await self.db.refresh(db_user)
        
        # Load organization
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.organization))
            .where(User.id == db_user.id)
        )
        return result.scalar_one()
    
    async def update(self, user_id: int, user_update: UserUpdate) -> Optional[User]:
        """Update user"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        db_user = result.scalar_one_or_none()
        
        if not db_user:
            return None
        
        update_data = user_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_user, field, value)
        
        await self.db.commit()
        await self.db.refresh(db_user)
        
        # Load organization
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.organization))
            .where(User.id == db_user.id)
        )
        return result.scalar_one()
    
    async def delete(self, user_id: int) -> bool:
        """Delete user (soft delete by setting inactive)"""
        result = await self.db.execute(
            select(User).where(User.id == user_id)
        )
        db_user = result.scalar_one_or_none()
        
        if not db_user:
            return False
        
        db_user.is_active = 0
        await self.db.commit()
        return True
    
    async def list_by_organization(self, org_id: int) -> List[User]:
        """List users by organization"""
        result = await self.db.execute(
            select(User)
            .options(selectinload(User.organization))
            .where(User.org_id == org_id)
            .order_by(User.created_at.desc())
        )
        return list(result.scalars().all())


class OrganizationRepository:
    """Repository for organization database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_by_id(self, org_id: int) -> Optional[Organization]:
        """Get organization by ID"""
        result = await self.db.execute(
            select(Organization).where(Organization.id == org_id)
        )
        return result.scalar_one_or_none()
    
    async def get_by_name(self, name: str) -> Optional[Organization]:
        """Get organization by name"""
        result = await self.db.execute(
            select(Organization).where(Organization.name == name)
        )
        return result.scalar_one_or_none()
    
    async def create(self, name: str, org_type: str, description: str = None) -> Organization:
        """Create new organization"""
        db_org = Organization(
            name=name,
            type=org_type,
            description=description
        )
        
        self.db.add(db_org)
        await self.db.commit()
        await self.db.refresh(db_org)
        return db_org
    
    async def list_all(self) -> List[Organization]:
        """List all organizations"""
        result = await self.db.execute(
            select(Organization).order_by(Organization.name)
        )
        return list(result.scalars().all())