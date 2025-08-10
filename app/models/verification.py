"""
Verification model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship

from app.db.base import Base


class Verification(Base):
    """Data verification records"""
    __tablename__ = "verifications"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    field = Column(String(100), nullable=False)  # Which field was verified
    status = Column(String(20), nullable=False)  # pending, verified, rejected
    verifier_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    evidence_url = Column(String(1000))  # Link to supporting documentation
    notes = Column(Text)
    verified_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Additional verification details
    verification_method = Column(String(50))  # document_review, site_visit, third_party, etc.
    confidence_level = Column(Integer)  # 1-5 scale
    
    # Relationships
    project = relationship("Project", back_populates="verifications")
    verifier = relationship("User", back_populates="verifications", foreign_keys=[verifier_id])
    
    def __repr__(self):
        return f"<Verification(project_id={self.project_id}, field='{self.field}', status='{self.status}')>"