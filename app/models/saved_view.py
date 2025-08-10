"""
Saved View model for user preferences
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base import Base


class SavedView(Base):
    """User saved views and filters"""
    __tablename__ = "saved_views"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(String(1000))
    filters_jsonb = Column(JSON, nullable=False)  # Saved filter criteria
    sort_by = Column(String(50), default="latest")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # View metadata
    is_public = Column(Integer, default=0)  # 0=private, 1=public
    use_count = Column(Integer, default=0)  # Track usage
    last_used = Column(DateTime)
    
    # Relationships
    user = relationship("User", back_populates="saved_views")
    
    def __repr__(self):
        return f"<SavedView(user_id={self.user_id}, name='{self.name}')>"