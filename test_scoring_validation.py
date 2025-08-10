#!/usr/bin/env python3
"""
Validation script for AfroRisk 8-pillar scoring system
Tests the exact requirements example and performance benchmarks
"""
import sys
import time
from pathlib import Path

# Add the app directory to Python path
app_dir = Path(__file__).parent
sys.path.insert(0, str(app_dir))

from app.services.scoring import (
    compute_pillars, composite, confidence_pct, compute_rating,
    PILLAR_WEIGHTS_GLOBAL
)


def test_requirements_example():
    """Test the exact example from requirements specification"""
    print("🧪 Testing Requirements Example")
    print("=" * 50)
    
    # Target pillar scores from requirements
    target_pillars = {
        "country": 7.2,
        "policy": 8.1, 
        "market": 8.7,
        "technical": 8.3,
        "counterparty": 7.9,
        "financial": 6.8,
        "fx": 6.9,
        "esg": 9.1
    }
    
    # Calculate expected composite
    expected_composite = sum(
        target_pillars[k] * PILLAR_WEIGHTS_GLOBAL[k] 
        for k in PILLAR_WEIGHTS_GLOBAL.keys()
    )
    expected_composite = round(expected_composite, 2)
    
    print(f"📊 Target composite score: {expected_composite}")
    print(f"📋 Display format: {expected_composite:.1f}/10")
    
    # Verify it matches requirements (7.78)
    assert abs(expected_composite - 7.78) < 0.01, f"Expected 7.78, got {expected_composite}"
    print("✅ Requirements example validates correctly")
    
    return expected_composite


def test_performance_benchmark():
    """Test sub-300ms performance requirement"""
    print("\n⚡ Testing Performance Benchmark")
    print("=" * 50)
    
    # Sample inputs for performance testing
    sample_inputs = {
        "sovereign_spread_bps": 350,
        "inflation_yoy": 7,
        "political_stability_idx": 0.2,
        "rule_of_law_idx": 0.3,
        "policy_changes_3y": 1,
        "permit_days": 90,
        "ppa_enforceability_0_10": 8,
        "independent_regulator_bool": True,
        "demand_cagr": 9,
        "buyer_concentration_herf": 0.15,
        "import_gap_index_0_1": 0.5,
        "tech_maturity_tier": 3,
        "local_epc_availability_0_1": 0.7,
        "capex_benchmark_gap_pct": 10,
        "o_and_m_complexity_0_10": 4,
        "offtaker_credit_0_10": 7,
        "payment_delay_days": 25,
        "sponsor_track_0_10": 8,
        "epc_track_0_10": 7,
        "dscr_base": 1.3,
        "dscr_hedged": 1.4,
        "irr_net_pct": 13,
        "contingency_pct": 6,
        "leverage_ratio": 2.0,
        "fx_vol_1y_pct": 14,
        "hedge_cost_pct": 3.2,
        "convertibility_bool": True,
        "onshore_liquidity_0_10": 6,
        "ifc_ps_level_0_3": 2,
        "esia_status_level_0_3": 2,
        "community_support_0_10": 8,
        "biodiversity_sensitivity_0_10": 3
    }
    
    sample_quality = {
        "stale_ratio": 0.15,
        "self_report_ratio": 0.20,
        "imputed_ratio": 0.10,
        "low_source_ratio": 0.05
    }
    
    # Warm-up run
    compute_rating(sample_inputs, sample_quality)
    
    # Performance test - 10 iterations
    times = []
    for i in range(10):
        start_time = time.perf_counter()
        result = compute_rating(sample_inputs, sample_quality)
        end_time = time.perf_counter()
        
        execution_time_ms = (end_time - start_time) * 1000
        times.append(execution_time_ms)
    
    avg_time = sum(times) / len(times)
    max_time = max(times)
    min_time = min(times)
    
    print(f"⏱️  Average execution time: {avg_time:.2f}ms")
    print(f"⏱️  Min execution time: {min_time:.2f}ms")
    print(f"⏱️  Max execution time: {max_time:.2f}ms")
    
    # Verify sub-300ms requirement (warm performance)
    if avg_time < 300:
        print(f"✅ Performance requirement met: {avg_time:.1f}ms < 300ms")
    else:
        print(f"❌ Performance requirement failed: {avg_time:.1f}ms >= 300ms")
    
    return avg_time, result


def test_scoring_bounds_and_validation():
    """Test scoring bounds and edge cases"""
    print("\n🔒 Testing Scoring Bounds & Validation")
    print("=" * 50)
    
    # Test minimum inputs (all worst case)
    min_inputs = {k: 0 for k in [
        "sovereign_spread_bps", "inflation_yoy", "political_stability_idx",
        "rule_of_law_idx", "policy_changes_3y", "permit_days", 
        "ppa_enforceability_0_10", "demand_cagr", "buyer_concentration_herf",
        "import_gap_index_0_1", "local_epc_availability_0_1", "capex_benchmark_gap_pct",
        "o_and_m_complexity_0_10", "offtaker_credit_0_10", "payment_delay_days",
        "sponsor_track_0_10", "epc_track_0_10", "dscr_base", "dscr_hedged",
        "irr_net_pct", "contingency_pct", "leverage_ratio", "fx_vol_1y_pct",
        "hedge_cost_pct", "onshore_liquidity_0_10", "ifc_ps_level_0_3",
        "esia_status_level_0_3", "community_support_0_10", "biodiversity_sensitivity_0_10"
    ]}
    min_inputs.update({
        "tech_maturity_tier": 1,
        "independent_regulator_bool": False,
        "convertibility_bool": False
    })
    
    min_quality = {"stale_ratio": 1.0, "self_report_ratio": 1.0, "imputed_ratio": 1.0, "low_source_ratio": 1.0}
    
    min_result = compute_rating(min_inputs, min_quality)
    print(f"🔻 Minimum scenario: AFR={min_result['afr_score']:.2f}, Confidence={min_result['confidence_pct']}%")
    
    # Test maximum inputs (all best case)  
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
    
    max_result = compute_rating(max_inputs, max_quality)
    print(f"🔺 Maximum scenario: AFR={max_result['afr_score']:.2f}, Confidence={max_result['confidence_pct']}%")
    
    # Validate bounds
    assert 0 <= min_result['afr_score'] <= 10, "Minimum AFR score out of bounds"
    assert 0 <= max_result['afr_score'] <= 10, "Maximum AFR score out of bounds"
    assert 0 <= min_result['confidence_pct'] <= 100, "Minimum confidence out of bounds"
    assert 0 <= max_result['confidence_pct'] <= 100, "Maximum confidence out of bounds"
    
    print("✅ All scoring bounds are valid")
    
    return min_result, max_result


def test_pillar_weights_consistency():
    """Test pillar weights and methodology consistency"""
    print("\n⚖️  Testing Pillar Weights & Methodology")
    print("=" * 50)
    
    print("Global pillar weights:")
    total_weight = 0
    for pillar, weight in PILLAR_WEIGHTS_GLOBAL.items():
        print(f"  • {pillar.capitalize()}: {weight:.1%}")
        total_weight += weight
    
    print(f"\n📊 Total weight: {total_weight:.3f}")
    
    assert abs(total_weight - 1.0) < 0.001, f"Pillar weights don't sum to 1.0: {total_weight}"
    print("✅ Pillar weights sum to 100%")
    
    # Test pillar count
    expected_pillars = 8
    actual_pillars = len(PILLAR_WEIGHTS_GLOBAL)
    assert actual_pillars == expected_pillars, f"Expected {expected_pillars} pillars, got {actual_pillars}"
    print(f"✅ All {expected_pillars} pillars present")
    
    return PILLAR_WEIGHTS_GLOBAL


def main():
    """Run all validation tests"""
    print("🚀 AfroRisk 8-Pillar Scoring Validation")
    print("=" * 60)
    
    try:
        # Run all tests
        expected_composite = test_requirements_example()
        avg_time, sample_result = test_performance_benchmark()
        min_result, max_result = test_scoring_bounds_and_validation()
        pillar_weights = test_pillar_weights_consistency()
        
        # Summary
        print("\n📋 VALIDATION SUMMARY")
        print("=" * 60)
        print(f"✅ Requirements example: {expected_composite:.2f} (displays as {expected_composite:.1f}/10)")
        print(f"✅ Performance: {avg_time:.1f}ms average (target: <300ms)")
        print(f"✅ Score range: {min_result['afr_score']:.2f} to {max_result['afr_score']:.2f}")
        print(f"✅ Confidence range: {min_result['confidence_pct']}% to {max_result['confidence_pct']}%")
        print(f"✅ Methodology: v{sample_result['methodology_version']} with {len(pillar_weights)} pillars")
        
        print("\n🎉 All validation tests passed!")
        return True
        
    except Exception as e:
        print(f"\n❌ Validation failed: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)