"""
AfroRisk Rating model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship

from app.db.base import Base


class Rating(Base):
    """AfroRisk rating for projects"""
    __tablename__ = "ratings"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    afr_score = Column(Numeric(5, 2), nullable=False)  # 0-100 AfroRisk score
    confidence_pct = Column(Numeric(5, 2), nullable=False)  # Confidence percentage
    methodology_version = Column(String(20), nullable=False, default="1.0.0")
    pillar_jsonb = Column(JSON, nullable=False)  # Individual pillar scores
    inputs_jsonb = Column(JSON, nullable=True)  # Raw inputs + quality metrics
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Data provenance and verification
    data_sources = Column(JSON)  # Sources used for scoring
    last_verified_at = Column(DateTime)
    verifier_id = Column(Integer, ForeignKey("users.id"))
    calculation_notes = Column(String(1000))
    
    # Relationships
    project = relationship("Project", back_populates="ratings")
    verifier = relationship("User", foreign_keys=[verifier_id])
    
    def __repr__(self):
        return f"<Rating(project_id={self.project_id}, afr_score={self.afr_score})>"