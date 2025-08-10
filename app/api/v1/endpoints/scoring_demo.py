"""
Scoring demonstration endpoint for validating the 8-pillar system
"""
from fastapi import APIRouter
from typing import Dict, Any
from decimal import Decimal

from app.services.scoring import (
    compute_rating, PILLAR_WEIGHTS_GLOBAL, compute_pillars, composite
)

router = APIRouter(prefix="/scoring-demo", tags=["scoring-demo"])


@router.get("/requirements-example")
async def test_requirements_example():
    """
    Demonstrate the exact requirements example
    
    Returns target pillar scores (Country 7.2, Policy 8.1, etc.) 
    that should produce composite 7.78 (displayed as 7.8/10)
    """
    
    # Inputs designed to produce the target pillar scores
    inputs = {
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
    
    quality = {
        "stale_ratio": 0.1,
        "self_report_ratio": 0.15, 
        "imputed_ratio": 0.15,
        "low_source_ratio": 0.05
    }
    
    # Compute rating
    result = compute_rating(inputs, quality, methodology="1.0.0")
    
    # Calculate pillar contributions for breakdown
    pillars = result["pillars"]
    contributions = {
        pillar: pillars[pillar] * PILLAR_WEIGHTS_GLOBAL[pillar]
        for pillar in pillars.keys()
    }
    
    return {
        "scenario": "Requirements Example",
        "target_composite": 7.78,
        "actual_composite": result["afr_score"],
        "display_format": f"{result['afr_score']:.1f}/10",
        "confidence_pct": result["confidence_pct"],
        "methodology_version": result["methodology_version"],
        "pillar_breakdown": {
            "scores": pillars,
            "weights": PILLAR_WEIGHTS_GLOBAL,
            "contributions": contributions,
            "total_contribution": sum(contributions.values())
        },
        "data_quality": result["inputs"]["quality"],
        "validation": {
            "meets_requirements": abs(result["afr_score"] - 7.78) < 0.01,
            "all_pillars_present": len(pillars) == 8,
            "weights_sum_to_one": abs(sum(PILLAR_WEIGHTS_GLOBAL.values()) - 1.0) < 0.001
        }
    }


@router.get("/performance-benchmark")
async def test_performance_benchmark():
    """Test sub-300ms performance requirement with timing data"""
    
    import time
    
    sample_inputs = {
        "sovereign_spread_bps": 350, "inflation_yoy": 7, "political_stability_idx": 0.2,
        "rule_of_law_idx": 0.3, "policy_changes_3y": 1, "permit_days": 90,
        "ppa_enforceability_0_10": 8, "independent_regulator_bool": True,
        "demand_cagr": 9, "buyer_concentration_herf": 0.15, "import_gap_index_0_1": 0.5,
        "tech_maturity_tier": 3, "local_epc_availability_0_1": 0.7, "capex_benchmark_gap_pct": 10,
        "o_and_m_complexity_0_10": 4, "offtaker_credit_0_10": 7, "payment_delay_days": 25,
        "sponsor_track_0_10": 8, "epc_track_0_10": 7, "dscr_base": 1.3, "dscr_hedged": 1.4,
        "irr_net_pct": 13, "contingency_pct": 6, "leverage_ratio": 2.0, "fx_vol_1y_pct": 14,
        "hedge_cost_pct": 3.2, "convertibility_bool": True, "onshore_liquidity_0_10": 6,
        "ifc_ps_level_0_3": 2, "esia_status_level_0_3": 2, "community_support_0_10": 8,
        "biodiversity_sensitivity_0_10": 3
    }
    
    sample_quality = {
        "stale_ratio": 0.15, "self_report_ratio": 0.20,
        "imputed_ratio": 0.10, "low_source_ratio": 0.05
    }
    
    # Warm-up run
    compute_rating(sample_inputs, sample_quality)
    
    # Performance test
    times = []
    for i in range(10):
        start_time = time.perf_counter()
        result = compute_rating(sample_inputs, sample_quality)
        end_time = time.perf_counter()
        
        execution_time_ms = (end_time - start_time) * 1000
        times.append(execution_time_ms)
    
    avg_time = sum(times) / len(times)
    
    return {
        "performance_test": {
            "target_requirement": "< 300ms",
            "average_time_ms": round(avg_time, 2),
            "min_time_ms": round(min(times), 2),
            "max_time_ms": round(max(times), 2),
            "meets_requirement": avg_time < 300,
            "iterations": len(times)
        },
        "sample_result": {
            "afr_score": result["afr_score"],
            "confidence_pct": result["confidence_pct"],
            "methodology_version": result["methodology_version"]
        }
    }


@router.get("/scoring-bounds")  
async def test_scoring_bounds():
    """Test minimum and maximum scoring scenarios"""
    
    # Minimum scenario (worst case inputs)
    min_inputs = {
        "sovereign_spread_bps": 1000, "inflation_yoy": 20, "political_stability_idx": -2.5,
        "rule_of_law_idx": -2.5, "policy_changes_3y": 10, "permit_days": 360,
        "ppa_enforceability_0_10": 0, "independent_regulator_bool": False,
        "demand_cagr": 0, "buyer_concentration_herf": 0.35, "import_gap_index_0_1": 0,
        "tech_maturity_tier": 1, "local_epc_availability_0_1": 0, "capex_benchmark_gap_pct": 30,
        "o_and_m_complexity_0_10": 10, "offtaker_credit_0_10": 0, "payment_delay_days": 120,
        "sponsor_track_0_10": 0, "epc_track_0_10": 0, "dscr_base": 1.0, "dscr_hedged": 1.0,
        "irr_net_pct": 8, "contingency_pct": 0, "leverage_ratio": 3.0, "fx_vol_1y_pct": 35,
        "hedge_cost_pct": 7.0, "convertibility_bool": False, "onshore_liquidity_0_10": 0,
        "ifc_ps_level_0_3": 0, "esia_status_level_0_3": 0, "community_support_0_10": 0,
        "biodiversity_sensitivity_0_10": 10
    }
    
    min_quality = {"stale_ratio": 1.0, "self_report_ratio": 1.0, "imputed_ratio": 1.0, "low_source_ratio": 1.0}
    
    # Maximum scenario (best case inputs)
    max_inputs = {
        "sovereign_spread_bps": 200, "inflation_yoy": 3, "political_stability_idx": 2.5,
        "rule_of_law_idx": 2.5, "policy_changes_3y": 0, "permit_days": 30,
        "ppa_enforceability_0_10": 10, "independent_regulator_bool": True,
        "demand_cagr": 15, "buyer_concentration_herf": 0.05, "import_gap_index_0_1": 1.0,
        "tech_maturity_tier": 3, "local_epc_availability_0_1": 1.0, "capex_benchmark_gap_pct": 0,
        "o_and_m_complexity_0_10": 0, "offtaker_credit_0_10": 10, "payment_delay_days": 0,
        "sponsor_track_0_10": 10, "epc_track_0_10": 10, "dscr_base": 2.0, "dscr_hedged": 2.0,
        "irr_net_pct": 18, "contingency_pct": 10, "leverage_ratio": 1.0, "fx_vol_1y_pct": 5,
        "hedge_cost_pct": 0.5, "convertibility_bool": True, "onshore_liquidity_0_10": 10,
        "ifc_ps_level_0_3": 3, "esia_status_level_0_3": 3, "community_support_0_10": 10,
        "biodiversity_sensitivity_0_10": 0
    }
    
    max_quality = {"stale_ratio": 0.0, "self_report_ratio": 0.0, "imputed_ratio": 0.0, "low_source_ratio": 0.0}
    
    min_result = compute_rating(min_inputs, min_quality)
    max_result = compute_rating(max_inputs, max_quality)
    
    return {
        "bounds_test": {
            "minimum_scenario": {
                "afr_score": min_result["afr_score"],
                "confidence_pct": min_result["confidence_pct"],
                "description": "Worst case: high country risk, poor policy environment, weak market"
            },
            "maximum_scenario": {
                "afr_score": max_result["afr_score"],
                "confidence_pct": max_result["confidence_pct"],
                "description": "Best case: low country risk, strong policy environment, excellent market"
            },
            "score_range": {
                "min": min_result["afr_score"],
                "max": max_result["afr_score"],
                "spread": max_result["afr_score"] - min_result["afr_score"]
            },
            "confidence_range": {
                "min": min_result["confidence_pct"],
                "max": max_result["confidence_pct"],
                "spread": max_result["confidence_pct"] - min_result["confidence_pct"]
            },
            "validation": {
                "scores_in_bounds": 0 <= min_result["afr_score"] <= 10 and 0 <= max_result["afr_score"] <= 10,
                "confidence_in_bounds": 0 <= min_result["confidence_pct"] <= 100 and 0 <= max_result["confidence_pct"] <= 100
            }
        }
    }


@router.get("/methodology-info")
async def get_methodology_info():
    """Get information about the scoring methodology and pillar weights"""
    
    return {
        "methodology": {
            "version": "1.0.0",
            "description": "AfroRisk 8-Pillar Investment Risk Scoring System",
            "total_pillars": len(PILLAR_WEIGHTS_GLOBAL),
            "score_range": "0.00 to 10.00",
            "confidence_range": "0% to 100%"
        },
        "pillar_weights": PILLAR_WEIGHTS_GLOBAL,
        "pillar_descriptions": {
            "country": "Sovereign risk: spreads, inflation, political stability, governance (20%)",
            "policy": "Regulatory environment: policy changes, permits, enforcement, independence (15%)",
            "market": "Demand dynamics: growth, concentration, import gaps (10%)",
            "technical": "Execution risk: technology maturity, local capacity, complexity (15%)",
            "counterparty": "Credit risk: offtaker quality, payment terms, sponsor track record (15%)",
            "financial": "Financial structure: coverage ratios, returns, contingency, leverage (10%)",
            "fx": "Currency risk: volatility, hedge costs, convertibility, liquidity (10%)",
            "esg": "Environmental/social: IFC standards, ESIA status, community support (5%)"
        },
        "data_quality_factors": {
            "freshness": "Age of data inputs (-30% penalty for stale data)",
            "verification": "Third-party vs self-reported (-40% penalty for self-reported)",
            "completeness": "Missing vs imputed data (-20% penalty for imputation)",
            "source_quality": "High vs low quality sources (-10% penalty for low quality)"
        },
        "performance_target": "< 300ms computation time (warm)"
    }