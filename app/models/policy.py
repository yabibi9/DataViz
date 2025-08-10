"""
Policy Event model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from app.db.base import Base


class PolicyEvent(Base):
    """Policy and regulatory events affecting investment climate"""
    __tablename__ = "policy_events"
    
    id = Column(Integer, primary_key=True, index=True)
    country = Column(String(3), nullable=False, index=True)  # ISO 3-letter code
    sector = Column(String(100), nullable=False, index=True)
    event_type = Column(String(50), nullable=False)  # regulation, incentive, policy, etc.
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=False)
    date_effective = Column(DateTime, nullable=False, index=True)
    impact_tag = Column(String(20), nullable=False, index=True)  # positive, negative, neutral
    source_url = Column(String(1000))
    verifier_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Additional metadata
    confidence_score = Column(Integer)  # 1-5 scale
    affected_projects = Column(String(1000))  # Comma-separated project IDs
    
    # Relationships
    verifier = relationship("User")
    
    def __repr__(self):
        return f"<PolicyEvent(country='{self.country}', title='{self.title[:50]}...')>"