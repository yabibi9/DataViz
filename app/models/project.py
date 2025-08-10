"""
Project and ProjectFlag models
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Numeric, DateTime, ForeignKey, Boolean, Index
from sqlalchemy.orm import relationship

from app.db.base import Base


class Project(Base):
    """Investment project model"""
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(500), nullable=False)
    summary = Column(Text, nullable=False)
    description = Column(Text)
    country = Column(String(3), nullable=False, index=True)  # ISO 3-letter code
    sector = Column(String(100), nullable=False, index=True)
    stage = Column(String(50), nullable=False, index=True)  # development, construction, operational
    currency = Column(String(3), nullable=False)
    ticket_usd = Column(Numeric(15, 2), nullable=False, index=True)
    timeline_months = Column(Integer, nullable=False)
    irr_min = Column(Numeric(5, 2), index=True)
    irr_max = Column(Numeric(5, 2), index=True)
    risk_level = Column(String(10), nullable=False, index=True)  # low, medium, high
    readiness_pct = Column(Numeric(5, 2), nullable=False, index=True)
    is_published = Column(Boolean, default=False, index=True)
    is_vetted = Column(Boolean, default=False, index=True)
    owner_org_id = Column(Integer, ForeignKey("orgs.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Additional project details
    location = Column(String(255))  # Specific location/region
    project_size_mw = Column(Numeric(10, 2))  # For energy projects
    expected_return = Column(Numeric(5, 2))
    debt_equity_ratio = Column(Numeric(5, 2))
    construction_start = Column(DateTime)
    commercial_operation = Column(DateTime)
    
    # Relationships
    owner_organization = relationship("Organization", back_populates="projects")
    project_flags = relationship("ProjectFlag", back_populates="project", uselist=False)
    ratings = relationship("Rating", back_populates="project")
    verifications = relationship("Verification", back_populates="project")
    attachments = relationship("Attachment", back_populates="project")
    hedge_quotes = relationship("HedgeQuote", back_populates="project")
    
    def __repr__(self):
        return f"<Project(slug='{self.slug}', title='{self.title[:50]}...')>"


class ProjectFlag(Base):
    """Project qualification flags"""
    __tablename__ = "project_flags"
    
    project_id = Column(Integer, ForeignKey("projects.id"), primary_key=True)
    data_vetted = Column(Boolean, default=False)
    hedge_available = Column(Boolean, default=False)
    permits_in_hand = Column(Boolean, default=False)
    blended_finance_fit = Column(Boolean, default=False)
    carbon_credits = Column(Boolean, default=False)
    dfi_backing = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    project = relationship("Project", back_populates="project_flags")


# Create indexes for full-text search and filtering
Index("idx_projects_fulltext", Project.title, Project.summary, postgresql_using="gin", 
      postgresql_ops={"title": "gin_trgm_ops", "summary": "gin_trgm_ops"})
Index("idx_projects_filters", Project.country, Project.sector, Project.stage, 
      Project.risk_level, Project.readiness_pct, Project.ticket_usd)
Index("idx_projects_published_vetted", Project.is_published, Project.is_vetted)