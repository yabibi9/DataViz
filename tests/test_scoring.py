"""
Unit tests for AfroRisk scoring service
"""
import pytest
from decimal import Decimal

from app.services.scoring import (
    s_linear, score_fx_vol, score_hedge_cost, score_dscr, score_irr,
    score_contingency, score_inflation, score_spread, score_policy_changes,
    score_permit_days, score_payment_delays, score_tech_maturity,
    pillar_country, pillar_policy, pillar_market, pillar_technical,
    pillar_counterparty, pillar_financial, pillar_fx, pillar_esg,
    compute_pillars, composite, confidence_pct, compute_rating,
    PILLAR_WEIGHTS_GLOBAL
)


class TestLinearScaling:
    """Test the core linear scaling function"""
    
    def test_s_linear_normal(self):
        """Test normal scaling without inversion"""
        assert s_linear(5, 0, 10) == 5.0
        assert s_linear(0, 0, 10) == 0.0
        assert s_linear(10, 0, 10) == 10.0
        assert s_linear(-5, 0, 10) == 0.0  # Clamped
        assert s_linear(15, 0, 10) == 10.0  # Clamped
    
    def test_s_linear_inverted(self):
        """Test inverted scaling (higher input = lower score)"""
        assert s_linear(5, 0, 10, invert=True) == 5.0
        assert s_linear(0, 0, 10, invert=True) == 10.0
        assert s_linear(10, 0, 10, invert=True) == 0.0
    
    def test_s_linear_edge_cases(self):
        """Test edge cases for linear scaling"""
        # Same lo and hi should return 0
        assert s_linear(5, 5, 5) == 0.0


class TestIndividualScorers:
    """Test individual metric scoring functions"""
    
    def test_score_fx_vol(self):
        """Test FX volatility scoring"""
        assert score_fx_vol(5) == 10.0  # Low vol = high score
        assert score_fx_vol(35) == 0.0   # High vol = low score
        assert score_fx_vol(20) == 5.0   # Mid vol = mid score
    
    def test_score_dscr(self):
        """Test debt service coverage ratio scoring"""
        assert score_dscr(1.0) == 0.0   # Minimum coverage
        assert score_dscr(2.0) == 10.0  # Good coverage
        assert score_dscr(1.5) == 5.0   # Moderate coverage
        assert score_dscr(3.0) == 10.0  # Capped at max
    
    def test_score_irr(self):
        """Test IRR scoring"""
        assert score_irr(8) == 0.0   # Minimum return
        assert score_irr(18) == 10.0 # Good return
        assert score_irr(13) == 5.0  # Moderate return
    
    def test_score_tech_maturity(self):
        """Test technology maturity scoring"""
        assert score_tech_maturity(1) == 3   # Nascent
        assert score_tech_maturity(2) == 7   # Developing
        assert score_tech_maturity(3) == 10  # Proven
        assert score_tech_maturity(4) == 6   # Default for unknown
    
    def test_score_policy_changes(self):
        """Test policy changes scoring (logarithmic)"""
        assert score_policy_changes(0) == 10.0  # No changes = best
        assert score_policy_changes(1) > 7.0    # Few changes = good
        assert score_policy_changes(5) < 5.0    # Many changes = poor


class TestPillarComputations:
    """Test pillar computation functions"""
    
    def get_sample_inputs(self) -> dict:
        """Get sample inputs for testing"""
        return {
            # Country pillar inputs
            "sovereign_spread_bps": 400,
            "inflation_yoy": 8,
            "political_stability_idx": 0.5,
            "rule_of_law_idx": 0.2,
            
            # Policy pillar inputs  
            "policy_changes_3y": 2,
            "permit_days": 120,
            "ppa_enforceability_0_10": 7,
            "independent_regulator_bool": True,
            
            # Market pillar inputs
            "demand_cagr": 8,
            "buyer_concentration_herf": 0.15,
            "import_gap_index_0_1": 0.6,
            
            # Technical pillar inputs
            "tech_maturity_tier": 3,
            "local_epc_availability_0_1": 0.8,
            "capex_benchmark_gap_pct": 5,
            "o_and_m_complexity_0_10": 3,
            
            # Counterparty pillar inputs
            "offtaker_credit_0_10": 8,
            "payment_delay_days": 15,
            "sponsor_track_0_10": 8,
            "epc_track_0_10": 7,
            
            # Financial pillar inputs
            "dscr_base": 1.4,
            "dscr_hedged": 1.6,
            "irr_net_pct": 14,
            "contingency_pct": 6,
            "leverage_ratio": 2.2,
            
            # FX pillar inputs
            "fx_vol_1y_pct": 12,
            "hedge_cost_pct": 2.8,
            "convertibility_bool": True,
            "onshore_liquidity_0_10": 7,
            
            # ESG pillar inputs
            "ifc_ps_level_0_3": 2,
            "esia_status_level_0_3": 2,
            "community_support_0_10": 9,
            "biodiversity_sensitivity_0_10": 2
        }
    
    def test_pillar_country(self):
        """Test country risk pillar computation"""
        inputs = self.get_sample_inputs()
        score = pillar_country(inputs)
        assert 0 <= score <= 10
        assert isinstance(score, float)
    
    def test_pillar_policy(self):
        """Test policy pillar computation"""
        inputs = self.get_sample_inputs()
        score = pillar_policy(inputs)
        assert 0 <= score <= 10
    
    def test_pillar_financial(self):
        """Test financial pillar computation"""
        inputs = self.get_sample_inputs()
        score = pillar_financial(inputs)
        assert 0 <= score <= 10
    
    def test_all_pillars_computed(self):
        """Test that all 8 pillars are computed"""
        inputs = self.get_sample_inputs()
        pillars = compute_pillars(inputs)
        
        expected_pillars = {"country", "policy", "market", "technical", 
                          "counterparty", "financial", "fx", "esg"}
        assert set(pillars.keys()) == expected_pillars
        
        # All scores should be in valid range
        for pillar, score in pillars.items():
            assert 0 <= score <= 10, f"Pillar {pillar} score {score} out of range"


class TestCompositeScoring:
    """Test composite score calculation"""
    
    def test_pillar_weights_sum_to_one(self):
        """Test that global pillar weights sum to 1.0"""
        total_weight = sum(PILLAR_WEIGHTS_GLOBAL.values())
        assert abs(total_weight - 1.0) < 0.001
    
    def test_composite_calculation(self):
        """Test composite score calculation"""
        # Use the exact example from requirements
        pillars = {
            "country": 7.2,
            "policy": 8.1, 
            "market": 8.7,
            "technical": 8.3,
            "counterparty": 7.9,
            "financial": 6.8,
            "fx": 6.9,
            "esg": 9.1
        }
        
        score = composite(pillars)
        # Should equal 7.78 per requirements
        assert abs(score - 7.78) < 0.01
    
    def test_composite_bounds(self):
        """Test composite score bounds"""
        # All pillars at minimum
        min_pillars = {k: 0.0 for k in PILLAR_WEIGHTS_GLOBAL.keys()}
        min_score = composite(min_pillars)
        assert min_score == 0.0
        
        # All pillars at maximum  
        max_pillars = {k: 10.0 for k in PILLAR_WEIGHTS_GLOBAL.keys()}
        max_score = composite(max_pillars)
        assert max_score == 10.0


class TestConfidenceScoring:
    """Test confidence percentage calculation"""
    
    def test_perfect_quality(self):
        """Test confidence with perfect data quality"""
        quality = {
            "stale_ratio": 0.0,
            "self_report_ratio": 0.0,
            "imputed_ratio": 0.0,
            "low_source_ratio": 0.0
        }
        conf = confidence_pct(quality)
        assert conf == 100
    
    def test_poor_quality(self):
        """Test confidence with poor data quality"""
        quality = {
            "stale_ratio": 1.0,      # All data stale: -30%
            "self_report_ratio": 1.0, # All self-reported: -40%
            "imputed_ratio": 1.0,    # All imputed: -20%
            "low_source_ratio": 1.0  # All low quality: -10%
        }
        conf = confidence_pct(quality)
        assert conf == 0  # Should be clamped at 0
    
    def test_moderate_quality(self):
        """Test confidence with moderate data quality"""
        quality = {
            "stale_ratio": 0.2,      # 20% stale: -6%
            "self_report_ratio": 0.1, # 10% self-reported: -4%
            "imputed_ratio": 0.3,    # 30% imputed: -6%
            "low_source_ratio": 0.1  # 10% low quality: -1%
        }
        conf = confidence_pct(quality)
        assert conf == 83  # 100 - 6 - 4 - 6 - 1 = 83


class TestIntegrationScenarios:
    """Integration tests for complete scoring scenarios"""
    
    def test_high_quality_project_scoring(self):
        """Test scoring for a high-quality project"""
        inputs = {
            # Strong country metrics
            "sovereign_spread_bps": 250,  # Low spread
            "inflation_yoy": 4,           # Low inflation
            "political_stability_idx": 1.0, # Stable
            "rule_of_law_idx": 1.5,       # Good governance
            
            # Good policy environment
            "policy_changes_3y": 1,       # Few changes
            "permit_days": 60,            # Fast permits
            "ppa_enforceability_0_10": 8, # Strong contracts
            "independent_regulator_bool": True,
            
            # Strong market dynamics
            "demand_cagr": 12,            # High growth
            "buyer_concentration_herf": 0.1, # Low concentration
            "import_gap_index_0_1": 0.8,  # High import needs
            
            # Proven technology
            "tech_maturity_tier": 3,      # Proven tech
            "local_epc_availability_0_1": 0.9, # Good local capacity
            "capex_benchmark_gap_pct": 2, # Close to benchmark
            "o_and_m_complexity_0_10": 2, # Low complexity
            
            # Strong counterparties
            "offtaker_credit_0_10": 9,    # Strong credit
            "payment_delay_days": 10,     # Fast payments
            "sponsor_track_0_10": 9,      # Proven sponsor
            "epc_track_0_10": 8,          # Good EPC
            
            # Strong financials
            "dscr_base": 1.8,            # Good coverage
            "dscr_hedged": 2.0,          # Better with hedging
            "irr_net_pct": 16,           # Good returns
            "contingency_pct": 8,        # Adequate contingency
            "leverage_ratio": 1.5,       # Conservative leverage
            
            # Manageable FX risk
            "fx_vol_1y_pct": 8,          # Low volatility
            "hedge_cost_pct": 1.5,       # Low hedge cost
            "convertibility_bool": True,  # Convertible
            "onshore_liquidity_0_10": 8, # Good liquidity
            
            # Strong ESG
            "ifc_ps_level_0_3": 3,       # Full compliance
            "esia_status_level_0_3": 3,  # Approved ESIA
            "community_support_0_10": 9, # Strong support
            "biodiversity_sensitivity_0_10": 1  # Low sensitivity
        }
        
        quality = {
            "stale_ratio": 0.05,         # Fresh data
            "self_report_ratio": 0.1,    # Mostly third-party
            "imputed_ratio": 0.1,        # Minimal imputation
            "low_source_ratio": 0.0      # High-quality sources
        }
        
        result = compute_rating(inputs, quality)
        
        # Should be a strong score
        assert result["afr_score"] >= 8.0
        assert result["confidence_pct"] >= 80
        assert len(result["pillars"]) == 8
        
    def test_requirements_example(self):
        """Test the specific example from requirements"""
        # Build inputs that would produce the required pillar scores
        inputs = self._build_inputs_for_target_pillars()
        
        quality = {
            "stale_ratio": 0.1,
            "self_report_ratio": 0.15,
            "imputed_ratio": 0.15,
            "low_source_ratio": 0.05
        }
        
        result = compute_rating(inputs, quality)
        
        # Should match requirements: composite 7.78 (displays as 7.8)
        assert abs(result["afr_score"] - 7.78) < 0.01
        
        # Check individual pillars are close to target
        pillars = result["pillars"]
        targets = {
            "country": 7.2, "policy": 8.1, "market": 8.7, "technical": 8.3,
            "counterparty": 7.9, "financial": 6.8, "fx": 6.9, "esg": 9.1
        }
        
        for pillar, target in targets.items():
            assert abs(pillars[pillar] - target) < 0.3, f"Pillar {pillar}: got {pillars[pillar]}, expected ~{target}"
    
    def _build_inputs_for_target_pillars(self) -> dict:
        """Build inputs that approximate the requirements example"""
        # This is a reverse-engineering exercise to hit the target scores
        return {
            # Country: target 7.2 (moderate risk)
            "sovereign_spread_bps": 450,
            "inflation_yoy": 9,
            "political_stability_idx": 0.3,
            "rule_of_law_idx": 0.4,
            
            # Policy: target 8.1 (good environment)
            "policy_changes_3y": 1,
            "permit_days": 90,
            "ppa_enforceability_0_10": 8,
            "independent_regulator_bool": True,
            
            # Market: target 8.7 (strong market)
            "demand_cagr": 10,
            "buyer_concentration_herf": 0.12,
            "import_gap_index_0_1": 0.7,
            
            # Technical: target 8.3 (good execution)
            "tech_maturity_tier": 3,
            "local_epc_availability_0_1": 0.75,
            "capex_benchmark_gap_pct": 8,
            "o_and_m_complexity_0_10": 3,
            
            # Counterparty: target 7.9 (solid counterparties)
            "offtaker_credit_0_10": 8,
            "payment_delay_days": 20,
            "sponsor_track_0_10": 8,
            "epc_track_0_10": 7,
            
            # Financial: target 6.8 (acceptable returns)
            "dscr_base": 1.25,
            "dscr_hedged": 1.35,
            "irr_net_pct": 11,
            "contingency_pct": 7,
            "leverage_ratio": 2.5,
            
            # FX: target 6.9 (manageable currency risk)
            "fx_vol_1y_pct": 18,
            "hedge_cost_pct": 4.0,
            "convertibility_bool": True,
            "onshore_liquidity_0_10": 6,
            
            # ESG: target 9.1 (excellent ESG)
            "ifc_ps_level_0_3": 3,
            "esia_status_level_0_3": 2,
            "community_support_0_10": 9,
            "biodiversity_sensitivity_0_10": 1
        }


if __name__ == "__main__":
    pytest.main([__file__, "-v"])