"""
Audit Log model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base import Base


class AuditLog(Base):
    """Audit trail for all system changes"""
    __tablename__ = "audit_log"
    
    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    action = Column(String(50), nullable=False)  # create, update, delete, verify
    entity = Column(String(50), nullable=False, index=True)  # projects, ratings, policy_events
    entity_id = Column(Integer, nullable=False, index=True)
    before_jsonb = Column(JSON)  # State before change
    after_jsonb = Column(JSON)  # State after change
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Additional audit metadata
    ip_address = Column(String(45))  # Support IPv6
    user_agent = Column(String(500))
    request_id = Column(String(50))
    
    # Relationships
    actor = relationship("User", back_populates="audit_logs")
    
    def __repr__(self):
        return f"<AuditLog(actor_id={self.actor_id}, action='{self.action}', entity='{self.entity}')>"