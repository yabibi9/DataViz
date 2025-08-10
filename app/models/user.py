"""
User and Organization models
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.db.base import Base


class Organization(Base):
    """Organization model"""
    __tablename__ = "orgs"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)  # sponsor, investor, verifier, DFI, etc.
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    users = relationship("User", back_populates="organization")
    projects = relationship("Project", back_populates="owner_organization")


class User(Base):
    """User model with role-based access control"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)  # INVESTOR, DEVELOPER, ANALYST, ADMIN
    org_id = Column(Integer, ForeignKey("orgs.id"))
    first_name = Column(String(100))
    last_name = Column(String(100))
    is_active = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime)
    
    # Relationships
    organization = relationship("Organization", back_populates="users")
    saved_views = relationship("SavedView", back_populates="user")
    verifications = relationship("Verification", back_populates="verifier", foreign_keys="Verification.verifier_id")
    audit_logs = relationship("AuditLog", back_populates="actor")
    
    def __repr__(self):
        return f"<User(email='{self.email}', role='{self.role}')>"