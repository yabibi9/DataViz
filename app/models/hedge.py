"""
Hedge Quote model
"""
from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Numeric
from sqlalchemy.orm import relationship

from app.db.base import Base


class HedgeQuote(Base):
    """FX and commodity hedge quotes for projects"""
    __tablename__ = "hedge_quotes"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    ccy_pair = Column(String(7), nullable=False)  # e.g., USD/KES
    tenor_months = Column(Integer, nullable=False)  # Hedge duration
    instrument = Column(String(50), nullable=False)  # forward, option, swap
    price_bps = Column(Numeric(8, 2), nullable=False)  # Price in basis points
    provider = Column(String(100), nullable=False)
    quoted_at = Column(DateTime, default=datetime.utcnow, index=True)
    expires_at = Column(DateTime, nullable=False)
    
    # Quote details
    notional_amount = Column(Numeric(15, 2))
    margin_requirement = Column(Numeric(10, 2))
    credit_rating_required = Column(String(10))
    
    # Relationships
    project = relationship("Project", back_populates="hedge_quotes")
    
    def __repr__(self):
        return f"<HedgeQuote(project_id={self.project_id}, ccy_pair='{self.ccy_pair}', price_bps={self.price_bps})>"