"""
AfroRisk 8-Pillar Scoring Service

Implements versioned risk scoring methodology with confidence assessment.
Maps raw project data to normalized scores (0-10) across 8 risk pillars.
"""
import math
from typing import Dict, Any, Optional
from decimal import Decimal


# Pillar weights must sum to 1.0
PILLAR_WEIGHTS_GLOBAL = {
    "country": 0.20, 
    "policy": 0.15, 
    "market": 0.10, 
    "technical": 0.15,
    "counterparty": 0.15, 
    "financial": 0.10, 
    "fx": 0.10, 
    "esg": 0.05
}


def s_linear(x: float, lo: float, hi: float, invert: bool = False) -> float:
    """
    Linear scaling function mapping [lo, hi] to [0, 10]
    
    Args:
        x: Input value to scale
        lo: Lower bound of input range
        hi: Upper bound of input range  
        invert: If True, higher input = lower score (worse is higher)
    
    Returns:
        Score from 0-10, clamped to bounds
    """
    t = (x - lo) / (hi - lo) if hi != lo else 0
    t = max(0, min(1, t))
    return 10 * (1 - t) if invert else 10 * t


# Individual metric normalizers
def score_fx_vol(vol_pct: float) -> float:
    """FX volatility: 5-35% maps to 10-0 (higher vol = worse)"""
    return s_linear(vol_pct, lo=5, hi=35, invert=True)


def score_hedge_cost(pct: float) -> float:  
    """Hedge cost: 0.5-7.0% maps to 10-0 (higher cost = worse)"""
    return s_linear(pct, lo=0.5, hi=7.0, invert=True)


def score_dscr(dscr: float) -> float:
    """Debt service coverage ratio: 1.0-2.0+ maps to 0-10"""
    return s_linear(dscr, lo=1.0, hi=2.0, invert=False)


def score_irr(irr_pct: float) -> float:
    """IRR percentage: 8-18% maps to 0-10"""
    return s_linear(irr_pct, lo=8, hi=18)


def score_contingency(pct_of_capex: float) -> float:
    """Contingency as % of capex: 0-10% maps to 0-10"""
    return s_linear(pct_of_capex, lo=0, hi=10)


def score_inflation(yoy: float) -> float:
    """Inflation rate: 3-20% YoY maps to 10-0 (lower is better)"""
    return s_linear(yoy, lo=3, hi=20, invert=True)


def score_spread(bps: float) -> float:
    """Sovereign spread: 200-1000 bps maps to 10-0 (lower is better)"""
    return s_linear(bps, lo=200, hi=1000, invert=True)


def score_policy_changes(n3y: int) -> float:
    """Policy changes in 3 years: fewer is better (logarithmic penalty)"""
    return max(0, min(10, 10 - 3 * math.log1p(max(0, n3y))))


def score_permit_days(days: int) -> float:
    """Permit approval days: 30-360 days maps to 10-0"""
    return s_linear(days, lo=30, hi=360, invert=True)


def score_offtaker_credit(x: float) -> float:
    """Already normalized 0-10 score, just clamp bounds"""
    return max(0, min(10, x))


def score_payment_delays(days: int) -> float:
    """Payment delay days: 0-120 days maps to 10-0"""
    return s_linear(days, lo=0, hi=120, invert=True)


def score_tech_maturity(tier: int) -> float:
    """Technology maturity tier: 1=nascent(3), 2=developing(7), 3=proven(10)"""
    return {1: 3, 2: 7, 3: 10}.get(tier, 6)


def score_local_epc_availability(idx: float) -> float:
    """Local EPC availability index 0-1 maps to 0-10"""
    return max(0, min(10, idx * 10))


def score_rule_of_law(idx: float) -> float:
    """World Governance Indicator rule of law: -2.5 to 2.5 maps to 0-10"""
    return s_linear(idx, lo=-2.5, hi=2.5)


def score_ifc_ps(level: int) -> float:
    """IFC Performance Standards: 0=none(2), 1=screening(6), 2=draft(8), 3=approved(10)"""
    return {0: 2, 1: 6, 2: 8, 3: 10}.get(level, 4)


def score_convertibility(flag: bool) -> float:
    """Currency convertibility: True=10, False=4"""
    return 10 if flag else 4


# Pillar computation functions
def pillar_country(d: Dict[str, Any]) -> float:
    """
    Country risk pillar (weight: 0.20)
    Inputs: sovereign_spread_bps, inflation_yoy, political_stability_idx, rule_of_law_idx
    """
    a = 0.35 * score_spread(d.get("sovereign_spread_bps", 500))
    b = 0.25 * score_inflation(d.get("inflation_yoy", 10))  
    c = 0.20 * s_linear(d.get("political_stability_idx", 0), -2.5, 2.5)
    e = 0.20 * score_rule_of_law(d.get("rule_of_law_idx", 0))
    return a + b + c + e


def pillar_policy(d: Dict[str, Any]) -> float:
    """
    Policy & regulatory pillar (weight: 0.15)
    Inputs: policy_changes_3y, permit_days, ppa_enforceability_0_10, independent_regulator_bool
    """
    return (
        0.25 * score_policy_changes(d.get("policy_changes_3y", 2)) +
        0.35 * score_permit_days(d.get("permit_days", 180)) +
        0.25 * score_offtaker_credit(d.get("ppa_enforceability_0_10", 6)) +
        0.15 * (10 if d.get("independent_regulator_bool", False) else 5)
    )


def pillar_market(d: Dict[str, Any]) -> float:
    """
    Market dynamics pillar (weight: 0.10)
    Inputs: demand_cagr, buyer_concentration_herfindahl_0_1, import_gap_index_0_1
    """
    return (
        0.45 * s_linear(d.get("demand_cagr", 5), 0, 15) +
        0.30 * s_linear(d.get("buyer_concentration_herf", 0.2), 0.05, 0.35, invert=True) +
        0.25 * max(0, min(10, d.get("import_gap_index_0_1", 0.3) * 10))
    )


def pillar_technical(d: Dict[str, Any]) -> float:
    """
    Technical & execution pillar (weight: 0.15)
    Inputs: tech_maturity_tier, local_epc_availability_0_1, capex_benchmark_gap_pct, o_and_m_complexity_0_10
    """
    return (
        0.35 * score_tech_maturity(d.get("tech_maturity_tier", 2)) +
        0.25 * score_local_epc_availability(d.get("local_epc_availability_0_1", 0.5)) +
        0.20 * s_linear(abs(d.get("capex_benchmark_gap_pct", 10)), 0, 30, invert=True) +
        0.20 * s_linear(d.get("o_and_m_complexity_0_10", 5), 0, 10, invert=True)
    )


def pillar_counterparty(d: Dict[str, Any]) -> float:
    """
    Counterparty risk pillar (weight: 0.15)
    Inputs: offtaker_credit_0_10, payment_delay_days, sponsor_track_0_10, epc_track_0_10
    """
    return (
        0.40 * score_offtaker_credit(d.get("offtaker_credit_0_10", 6)) +
        0.25 * score_payment_delays(d.get("payment_delay_days", 30)) +
        0.20 * score_offtaker_credit(d.get("sponsor_track_0_10", 7)) +
        0.15 * score_offtaker_credit(d.get("epc_track_0_10", 7))
    )


def pillar_financial(d: Dict[str, Any]) -> float:
    """
    Financial structure pillar (weight: 0.10)
    Inputs: dscr_base, dscr_hedged, irr_net_pct, contingency_pct, leverage_ratio
    """
    lev_pen = s_linear(d.get("leverage_ratio", 2.0), 1.0, 3.0, invert=True)
    return (
        0.30 * score_dscr(d.get("dscr_base", 1.3)) +
        0.20 * score_dscr(d.get("dscr_hedged", 1.4)) +
        0.30 * score_irr(d.get("irr_net_pct", 12)) +
        0.10 * score_contingency(d.get("contingency_pct", 5)) +
        0.10 * lev_pen
    )


def pillar_fx(d: Dict[str, Any]) -> float:
    """
    FX & currency risk pillar (weight: 0.10)
    Inputs: fx_vol_1y_pct, hedge_cost_pct, convertibility_bool, onshore_liquidity_0_10
    """
    return (
        0.40 * score_fx_vol(d.get("fx_vol_1y_pct", 15)) +
        0.30 * score_hedge_cost(d.get("hedge_cost_pct", 3.5)) +
        0.15 * (10 if d.get("convertibility_bool", True) else 4) +
        0.15 * score_offtaker_credit(d.get("onshore_liquidity_0_10", 6))
    )


def pillar_esg(d: Dict[str, Any]) -> float:
    """
    ESG & environmental pillar (weight: 0.05)
    Inputs: ifc_ps_level_0_3, esia_status_level_0_3, community_support_0_10, biodiversity_sensitivity_0_10
    """
    return (
        0.35 * score_ifc_ps(d.get("ifc_ps_level_0_3", 1)) +
        0.25 * score_ifc_ps(d.get("esia_status_level_0_3", 1)) +
        0.25 * score_offtaker_credit(d.get("community_support_0_10", 7)) +
        0.15 * s_linear(d.get("biodiversity_sensitivity_0_10", 3), 0, 10, invert=True)
    )


def compute_pillars(inputs: Dict[str, Any]) -> Dict[str, float]:
    """
    Compute all 8 pillar scores from raw inputs
    
    Args:
        inputs: Dictionary of raw project data
        
    Returns:
        Dictionary mapping pillar names to scores (0-10)
    """
    return {
        "country": pillar_country(inputs),
        "policy": pillar_policy(inputs),
        "market": pillar_market(inputs),
        "technical": pillar_technical(inputs),
        "counterparty": pillar_counterparty(inputs),
        "financial": pillar_financial(inputs),
        "fx": pillar_fx(inputs),
        "esg": pillar_esg(inputs),
    }


def composite(pillars: Dict[str, float]) -> float:
    """
    Calculate weighted composite score from pillar scores
    
    Args:
        pillars: Dictionary of pillar scores (0-10)
        
    Returns:
        Weighted composite score rounded to 2 decimal places
    """
    return round(sum(pillars[k] * PILLAR_WEIGHTS_GLOBAL[k] for k in PILLAR_WEIGHTS_GLOBAL), 2)


def confidence_pct(quality: Dict[str, float]) -> int:
    """
    Calculate confidence percentage based on data quality metrics
    
    Args:
        quality: Dict with ratios (0-1) for:
            - stale_ratio: Proportion of inputs older than threshold
            - self_report_ratio: Proportion from self-reported sources
            - imputed_ratio: Proportion of imputed/estimated values  
            - low_source_ratio: Proportion from low-quality sources
            
    Returns:
        Confidence percentage (0-100)
    """
    score = 100
    score -= int(30 * quality.get("stale_ratio", 0))        # -30% for stale data
    score -= int(40 * quality.get("self_report_ratio", 0))  # -40% for self-reported
    score -= int(20 * quality.get("imputed_ratio", 0))      # -20% for imputed  
    score -= int(10 * quality.get("low_source_ratio", 0))   # -10% for low quality sources
    return max(0, min(100, score))


def compute_rating(inputs: Dict[str, Any], quality: Dict[str, float], 
                  methodology: str = "1.0.0") -> Dict[str, Any]:
    """
    Main entry point: compute complete AfroRisk rating
    
    Args:
        inputs: Raw project data dictionary
        quality: Data quality metrics dictionary
        methodology: Version string for methodology used
        
    Returns:
        Complete rating result with AFR score, confidence, pillars, and metadata
    """
    pillars = compute_pillars(inputs)
    afr = composite(pillars)
    conf = confidence_pct(quality)
    
    return {
        "afr_score": afr,
        "confidence_pct": conf,
        "pillars": pillars,
        "inputs": {"raw": inputs, "quality": quality},
        "methodology_version": methodology,
    }


class AfroRiskScoringService:
    """Service class for AfroRisk scoring operations"""
    
    def __init__(self, methodology_version: str = "1.0.0"):
        self.methodology_version = methodology_version
    
    async def calculate_score(
        self,
        project_data: Dict[str, Any],
        country_stats: Optional[Dict[str, Any]] = None,
        policy_score: Optional[float] = None,
        counterparty_score: Optional[float] = None,
        fx_stats: Optional[Dict[str, Any]] = None,
        esg_inputs: Optional[Dict[str, Any]] = None
    ) -> tuple[Decimal, Decimal, Dict[str, float]]:
        """
        Calculate AfroRisk score from project data and external inputs
        
        Returns:
            Tuple of (afr_score, confidence_pct, pillars_dict)
        """
        
        # Build inputs dictionary from various sources
        inputs = self._build_inputs_dict(
            project_data, country_stats, policy_score, 
            counterparty_score, fx_stats, esg_inputs
        )
        
        # Assess data quality
        quality = self._assess_data_quality(inputs, project_data)
        
        # Compute rating
        result = compute_rating(inputs, quality, self.methodology_version)
        
        return (
            Decimal(str(result["afr_score"])),
            Decimal(str(result["confidence_pct"])),
            result["pillars"]
        )
    
    def _build_inputs_dict(
        self, 
        project_data: Dict[str, Any],
        country_stats: Optional[Dict[str, Any]],
        policy_score: Optional[float], 
        counterparty_score: Optional[float],
        fx_stats: Optional[Dict[str, Any]],
        esg_inputs: Optional[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Build complete inputs dictionary for scoring"""
        
        inputs = {}
        
        # Country pillar inputs
        if country_stats:
            inputs.update({
                "sovereign_spread_bps": country_stats.get("sovereign_spread_bps", 500),
                "inflation_yoy": country_stats.get("inflation_rate", 10),
                "political_stability_idx": country_stats.get("political_stability", 0),
                "rule_of_law_idx": country_stats.get("governance_score", 60) / 100 * 5 - 2.5
            })
        
        # Policy pillar inputs  
        inputs.update({
            "policy_changes_3y": 2,  # Default moderate changes
            "permit_days": 180,      # Default permit timeline
            "ppa_enforceability_0_10": policy_score or 6,
            "independent_regulator_bool": True
        })
        
        # Market pillar inputs (derived from sector/country)
        inputs.update({
            "demand_cagr": 6.5,      # Default growth rate
            "buyer_concentration_herf": 0.25,
            "import_gap_index_0_1": 0.4
        })
        
        # Technical pillar inputs (derived from project data)
        stage_to_maturity = {"concept": 1, "development": 2, "construction": 3, "operational": 3}
        inputs.update({
            "tech_maturity_tier": stage_to_maturity.get(project_data.get("stage"), 2),
            "local_epc_availability_0_1": 0.6,  # Default availability
            "capex_benchmark_gap_pct": 15,       # Default benchmark gap
            "o_and_m_complexity_0_10": 4         # Default complexity
        })
        
        # Counterparty pillar inputs
        inputs.update({
            "offtaker_credit_0_10": counterparty_score or 6,
            "payment_delay_days": 45,            # Default payment terms
            "sponsor_track_0_10": 7,             # Default sponsor rating
            "epc_track_0_10": 7                  # Default EPC rating
        })
        
        # Financial pillar inputs (derived from project financials)
        inputs.update({
            "dscr_base": 1.35,                   # Default coverage ratio
            "dscr_hedged": 1.45,                 # With hedging
            "irr_net_pct": float(project_data.get("irr_min", 12)),
            "contingency_pct": 8,                # Default contingency
            "leverage_ratio": float(project_data.get("debt_equity_ratio", 70)) / 30
        })
        
        # FX pillar inputs
        if fx_stats:
            inputs.update({
                "fx_vol_1y_pct": fx_stats.get("volatility", 15),
                "hedge_cost_pct": 3.5,           # Default hedge cost
                "convertibility_bool": True,      # Most currencies convertible
                "onshore_liquidity_0_10": 6      # Default liquidity
            })
        
        # ESG pillar inputs
        if esg_inputs:
            inputs.update({
                "ifc_ps_level_0_3": esg_inputs.get("environmental_score", 70) // 25,
                "esia_status_level_0_3": 2,      # Default ESIA status
                "community_support_0_10": esg_inputs.get("social_score", 70) // 10,
                "biodiversity_sensitivity_0_10": 4  # Default sensitivity
            })
        
        return inputs
    
    def _assess_data_quality(
        self, 
        inputs: Dict[str, Any], 
        project_data: Dict[str, Any]
    ) -> Dict[str, float]:
        """Assess data quality metrics for confidence calculation"""
        
        # Simple heuristics for data quality assessment
        has_recent_data = bool(project_data.get("is_vetted"))
        has_external_data = len(inputs) > 20  # More inputs = better quality
        is_self_reported = not project_data.get("data_vetted", True)
        
        return {
            "stale_ratio": 0.1 if has_recent_data else 0.3,     # 10% stale if vetted, 30% if not
            "self_report_ratio": 0.4 if is_self_reported else 0.1,  # High penalty for self-report
            "imputed_ratio": 0.2 if not has_external_data else 0.1, # Some imputation expected
            "low_source_ratio": 0.05  # Minimal low-quality sources
        }