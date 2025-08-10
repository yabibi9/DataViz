"""
AfroRisk Scoring Service
Production-grade scoring algorithm for African investment projects
"""
import logging
from typing import Dict, Optional, Tuple
from decimal import Decimal
from datetime import datetime, timedelta

from app.core.config import settings
from app.schemas.rating import PillarBreakdown

logger = logging.getLogger(__name__)


class AfroRiskScoringService:
    """AfroRisk scoring algorithm implementation"""
    
    def __init__(self):
        self.weights = settings.AFRORISK_WEIGHTS
        self.methodology_version = "1.0.0"
    
    async def calculate_score(
        self,
        project_data: dict,
        country_stats: dict,
        policy_score: float,
        counterparty_score: float,
        fx_stats: dict,
        esg_inputs: dict
    ) -> Tuple[float, float, Dict[str, float]]:
        """
        Calculate AfroRisk score with confidence percentage and pillar breakdown
        
        Args:
            project_data: Project information (sector, stage, size, etc.)
            country_stats: Macroeconomic indicators for the country
            policy_score: Policy and regulatory environment score
            counterparty_score: Counterparty creditworthiness
            fx_stats: Currency and FX risk metrics
            esg_inputs: Environmental, social, governance factors
        
        Returns:
            Tuple of (afr_score, confidence_pct, pillar_breakdown)
        """
        logger.info(f"Calculating AfroRisk score for project in {project_data.get('country')}")
        
        # Calculate individual pillar scores
        pillars = {}
        
        # Country Risk (20% weight)
        pillars['country'] = self._calculate_country_score(country_stats, project_data)
        
        # Policy Risk (15% weight)
        pillars['policy'] = policy_score
        
        # Market Risk (10% weight)
        pillars['market'] = self._calculate_market_score(project_data, country_stats)
        
        # Technical Risk (15% weight)
        pillars['technical'] = self._calculate_technical_score(project_data)
        
        # Counterparty Risk (15% weight)
        pillars['counterparty'] = counterparty_score
        
        # Financial Risk (10% weight)
        pillars['financial'] = self._calculate_financial_score(project_data)
        
        # FX Risk (10% weight)
        pillars['fx'] = self._calculate_fx_score(fx_stats, project_data)
        
        # ESG Risk (5% weight)
        pillars['esg'] = self._calculate_esg_score(esg_inputs, project_data)
        
        # Calculate weighted average
        afr_score = sum(score * self.weights[pillar] for pillar, score in pillars.items())
        
        # Calculate confidence based on data quality
        confidence_pct = self._calculate_confidence(project_data, country_stats, esg_inputs)
        
        logger.info(f"AfroRisk score calculated: {afr_score:.2f} (confidence: {confidence_pct:.1f}%)")
        
        return round(afr_score, 2), round(confidence_pct, 2), pillars
    
    def _calculate_country_score(self, country_stats: dict, project_data: dict) -> float:
        """Calculate country risk score (0-100, higher is better)"""
        try:
            # Base metrics with fallbacks
            gdp_growth = country_stats.get('gdp_growth', 3.0)
            inflation_rate = country_stats.get('inflation_rate', 5.0)
            political_stability = country_stats.get('political_stability', 0.0)  # -2.5 to 2.5
            governance_score = country_stats.get('governance_score', 50.0)
            sovereign_rating = country_stats.get('sovereign_rating', 'B')
            
            # Normalize and score each component
            gdp_score = min(100, max(0, (gdp_growth + 5) * 10))  # -5% to 10% -> 0-100
            inflation_score = max(0, 100 - (inflation_rate - 2) * 5)  # 2% optimal
            stability_score = (political_stability + 2.5) * 20  # -2.5 to 2.5 -> 0-100
            
            # Sovereign rating mapping
            rating_scores = {
                'AAA': 100, 'AA': 90, 'A': 80, 'BBB': 70, 'BB': 60,
                'B': 50, 'CCC': 30, 'CC': 20, 'C': 10, 'D': 0
            }
            sovereign_score = rating_scores.get(sovereign_rating.upper()[:3], 50)
            
            # Weighted average of country factors
            country_score = (
                gdp_score * 0.25 +
                inflation_score * 0.20 +
                stability_score * 0.25 +
                governance_score * 0.15 +
                sovereign_score * 0.15
            )
            
            return min(100, max(0, country_score))
            
        except Exception as e:
            logger.warning(f"Error calculating country score: {e}")
            return 50.0  # Neutral default
    
    def _calculate_market_score(self, project_data: dict, country_stats: dict) -> float:
        """Calculate market risk score"""
        try:
            sector = project_data.get('sector', '').lower()
            stage = project_data.get('stage', '').lower()
            
            # Sector risk mapping (renewable energy is lower risk)
            sector_scores = {
                'renewable_energy': 80,
                'infrastructure': 70,
                'agriculture': 65,
                'technology': 75,
                'manufacturing': 70,
                'mining': 60,
                'oil_gas': 55
            }
            
            # Stage risk mapping
            stage_scores = {
                'operational': 85,
                'construction': 70,
                'development': 60,
                'planning': 50
            }
            
            sector_score = sector_scores.get(sector, 65)
            stage_score = stage_scores.get(stage, 65)
            
            # Market size and competitiveness from country stats
            market_size = country_stats.get('market_size_score', 65)
            
            market_score = (sector_score * 0.4 + stage_score * 0.4 + market_size * 0.2)
            
            return min(100, max(0, market_score))
            
        except Exception as e:
            logger.warning(f"Error calculating market score: {e}")
            return 65.0
    
    def _calculate_technical_score(self, project_data: dict) -> float:
        """Calculate technical risk score"""
        try:
            stage = project_data.get('stage', '').lower()
            readiness_pct = float(project_data.get('readiness_pct', 50))
            
            # Base technical score from readiness
            base_score = readiness_pct
            
            # Adjust for project stage
            stage_multipliers = {
                'operational': 1.0,
                'construction': 0.9,
                'development': 0.8,
                'planning': 0.7
            }
            
            multiplier = stage_multipliers.get(stage, 0.8)
            technical_score = base_score * multiplier
            
            # Bonus for certain sectors with proven technology
            sector = project_data.get('sector', '').lower()
            if sector in ['renewable_energy', 'infrastructure']:
                technical_score += 5
            
            return min(100, max(0, technical_score))
            
        except Exception as e:
            logger.warning(f"Error calculating technical score: {e}")
            return 60.0
    
    def _calculate_financial_score(self, project_data: dict) -> float:
        """Calculate financial risk score"""
        try:
            irr_min = float(project_data.get('irr_min', 10))
            irr_max = float(project_data.get('irr_max', 15))
            debt_equity_ratio = float(project_data.get('debt_equity_ratio', 70))
            
            # IRR attractiveness (higher is better, but very high might indicate higher risk)
            avg_irr = (irr_min + irr_max) / 2
            if 12 <= avg_irr <= 18:
                irr_score = 85
            elif 8 <= avg_irr <= 25:
                irr_score = 70
            else:
                irr_score = 55
            
            # Debt-equity ratio optimization (60-80% debt is optimal)
            if 60 <= debt_equity_ratio <= 80:
                de_score = 85
            elif 40 <= debt_equity_ratio <= 90:
                de_score = 70
            else:
                de_score = 55
            
            financial_score = (irr_score * 0.6 + de_score * 0.4)
            
            return min(100, max(0, financial_score))
            
        except Exception as e:
            logger.warning(f"Error calculating financial score: {e}")
            return 65.0
    
    def _calculate_fx_score(self, fx_stats: dict, project_data: dict) -> float:
        """Calculate FX risk score"""
        try:
            currency = project_data.get('currency', 'USD')
            
            # USD projects have lower FX risk
            if currency == 'USD':
                base_fx_score = 90
            else:
                volatility = fx_stats.get('volatility', 15)  # Annual volatility %
                correlation_usd = fx_stats.get('correlation_usd', 0.3)
                
                # Lower volatility and higher USD correlation = lower risk
                volatility_score = max(0, 100 - volatility * 3)
                correlation_score = (correlation_usd + 1) * 50  # -1 to 1 -> 0 to 100
                
                base_fx_score = (volatility_score * 0.7 + correlation_score * 0.3)
            
            # Hedge availability bonus
            hedge_available = project_data.get('hedge_available', False)
            if hedge_available:
                base_fx_score += 10
            
            return min(100, max(0, base_fx_score))
            
        except Exception as e:
            logger.warning(f"Error calculating FX score: {e}")
            return 70.0
    
    def _calculate_esg_score(self, esg_inputs: dict, project_data: dict) -> float:
        """Calculate ESG risk score"""
        try:
            # Environmental score
            environmental = esg_inputs.get('environmental_score', 70)
            
            # Social score
            social = esg_inputs.get('social_score', 70)
            
            # Governance score
            governance = esg_inputs.get('governance_score', 65)
            
            # Sector-specific ESG considerations
            sector = project_data.get('sector', '').lower()
            sector_esg_bonus = {
                'renewable_energy': 15,
                'infrastructure': 5,
                'agriculture': 10,
                'technology': 5
            }
            
            bonus = sector_esg_bonus.get(sector, 0)
            
            esg_score = (environmental * 0.4 + social * 0.3 + governance * 0.3) + bonus
            
            return min(100, max(0, esg_score))
            
        except Exception as e:
            logger.warning(f"Error calculating ESG score: {e}")
            return 70.0
    
    def _calculate_confidence(self, project_data: dict, country_stats: dict, esg_inputs: dict) -> float:
        """Calculate confidence in the rating based on data quality"""
        try:
            confidence_factors = []
            
            # Data freshness
            created_at = project_data.get('created_at')
            if created_at:
                if isinstance(created_at, str):
                    created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                days_old = (datetime.now(created_at.tzinfo) - created_at).days
                if days_old <= 30:
                    confidence_factors.append(95)
                elif days_old <= 90:
                    confidence_factors.append(85)
                else:
                    confidence_factors.append(70)
            else:
                confidence_factors.append(60)
            
            # Data completeness
            required_fields = ['country', 'sector', 'stage', 'ticket_usd', 'readiness_pct']
            completeness = sum(1 for field in required_fields if project_data.get(field)) / len(required_fields)
            confidence_factors.append(completeness * 100)
            
            # Verification status
            if project_data.get('is_vetted', False):
                confidence_factors.append(95)
            elif project_data.get('data_vetted', False):
                confidence_factors.append(85)
            else:
                confidence_factors.append(70)
            
            # External data availability
            if country_stats and len(country_stats) > 3:
                confidence_factors.append(90)
            else:
                confidence_factors.append(70)
            
            # Calculate weighted average confidence
            confidence = sum(confidence_factors) / len(confidence_factors)
            
            return min(100, max(30, confidence))
            
        except Exception as e:
            logger.warning(f"Error calculating confidence: {e}")
            return 75.0