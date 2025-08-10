"""
Attachment model for project documents
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship

from app.db.base import Base


class Attachment(Base):
    """Project document attachments"""
    __tablename__ = "attachments"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    kind = Column(String(50), nullable=False)  # PPA, permits, financial_model, environmental_social
    filename = Column(String(500), nullable=False)
    s3_key = Column(String(1000), nullable=False)  # S3 object key
    file_size = Column(Numeric(12, 0))  # File size in bytes
    content_type = Column(String(100))
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Document metadata
    version = Column(String(20))
    status = Column(String(20), default="active")  # active, archived, deleted
    access_level = Column(String(20), default="private")  # public, private, restricted
    
    # Relationships
    project = relationship("Project", back_populates="attachments")
    uploader = relationship("User", foreign_keys=[uploaded_by])
    
    def __repr__(self):
        return f"<Attachment(project_id={self.project_id}, filename='{self.filename}')>"