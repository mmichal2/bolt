from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException

from backend.app.schemas import DecisionWeatherResponse, DomainResponse, GSIResponse, IndicatorDetail, IndicatorHistoryPoint


def _dt(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)


INDICATORS: dict[str, IndicatorDetail] = {
    "inflation_pressure": IndicatorDetail(
        id="inflation_pressure",
        name="Inflation Pressure Index",
        domain="economy",
        value=68.3,
        status="yellow",
        trend_7d=2.1,
        trend_30d=5.4,
        volatility=12.3,
        raw_data={"cpi_dev": 2.4, "ppi_dev": 1.7, "wage_pressure": 1.2},
        methodology={"formula": "0.30*CPI + 0.20*PPI + 0.20*Exp + 0.20*Commod + 0.10*Wages"},
        interpretation="Higher value means stronger inflation pressure.",
        limitations="Monthly release lag for macro series.",
        updated_at=_dt("2026-02-11T20:00:00Z"),
    ),
    "systemic_risk": IndicatorDetail(
        id="systemic_risk",
        name="Systemic Risk Index",
        domain="finance",
        value=74.9,
        status="red",
        trend_7d=3.4,
        trend_30d=6.8,
        volatility=16.1,
        raw_data={"credit_spreads": 1.9, "funding_stress": 2.2, "liquidity_gap": 1.6},
        methodology={"formula": "weighted spread/funding/liquidity stress blend"},
        interpretation="Higher value implies elevated contagion and liquidity risk.",
        limitations="Liquidity proxies can overshoot during headline spikes.",
        updated_at=_dt("2026-02-11T20:00:00Z"),
    ),
    "geopolitical_tension": IndicatorDetail(
        id="geopolitical_tension",
        name="Geopolitical Tension Index",
        domain="geopolitics",
        value=80.2,
        status="red",
        trend_7d=4.0,
        trend_30d=7.6,
        volatility=14.4,
        raw_data={"conflict_events": 38, "sanction_events": 12, "shipping_disruptions": 9},
        methodology={"formula": "severity-weighted event model with recency decay"},
        interpretation="Higher value means greater geopolitical escalation pressure.",
        limitations="OSINT event coverage differs by region and language.",
        updated_at=_dt("2026-02-11T20:00:00Z"),
    ),
    "energy_stress": IndicatorDetail(
        id="energy_stress",
        name="Energy Stress Index",
        domain="energy",
        value=70.4,
        status="red",
        trend_7d=2.9,
        trend_30d=4.8,
        volatility=11.5,
        raw_data={"oil_vol": 1.8, "gas_spike": 2.0, "inventory_tightness": 1.5},
        methodology={"formula": "energy price shock + inventory and outage risk factors"},
        interpretation="Higher values indicate greater stress in energy systems.",
        limitations="Regional utility data can be delayed or incomplete.",
        updated_at=_dt("2026-02-11T20:00:00Z"),
    ),
}

INDICATOR_HISTORY: dict[str, list[IndicatorHistoryPoint]] = {
    "inflation_pressure": [
        IndicatorHistoryPoint(timestamp=_dt("2026-02-02T00:00:00Z"), value=63.1),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-03T00:00:00Z"), value=63.7),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-04T00:00:00Z"), value=64.3),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-05T00:00:00Z"), value=65.5),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-06T00:00:00Z"), value=66.1),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-07T00:00:00Z"), value=66.8),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-08T00:00:00Z"), value=67.2),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-09T00:00:00Z"), value=67.7),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-10T00:00:00Z"), value=68.0),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-11T00:00:00Z"), value=68.3),
    ],
    "systemic_risk": [
        IndicatorHistoryPoint(timestamp=_dt("2026-02-02T00:00:00Z"), value=69.2),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-03T00:00:00Z"), value=69.9),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-04T00:00:00Z"), value=70.3),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-05T00:00:00Z"), value=71.4),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-06T00:00:00Z"), value=72.0),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-07T00:00:00Z"), value=72.8),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-08T00:00:00Z"), value=73.5),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-09T00:00:00Z"), value=74.0),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-10T00:00:00Z"), value=74.4),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-11T00:00:00Z"), value=74.9),
    ],
    "geopolitical_tension": [
        IndicatorHistoryPoint(timestamp=_dt("2026-02-02T00:00:00Z"), value=74.4),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-03T00:00:00Z"), value=75.1),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-04T00:00:00Z"), value=76.0),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-05T00:00:00Z"), value=77.2),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-06T00:00:00Z"), value=77.8),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-07T00:00:00Z"), value=78.3),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-08T00:00:00Z"), value=79.1),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-09T00:00:00Z"), value=79.6),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-10T00:00:00Z"), value=79.9),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-11T00:00:00Z"), value=80.2),
    ],
    "energy_stress": [
        IndicatorHistoryPoint(timestamp=_dt("2026-02-02T00:00:00Z"), value=66.4),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-03T00:00:00Z"), value=66.8),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-04T00:00:00Z"), value=67.5),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-05T00:00:00Z"), value=68.2),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-06T00:00:00Z"), value=68.7),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-07T00:00:00Z"), value=69.0),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-08T00:00:00Z"), value=69.3),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-09T00:00:00Z"), value=69.8),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-10T00:00:00Z"), value=70.1),
        IndicatorHistoryPoint(timestamp=_dt("2026-02-11T00:00:00Z"), value=70.4),
    ],
}

GSI = GSIResponse(
    value=72.4,
    status="red",
    trend_7d=3.2,
    volatility=10.1,
    domain_scores={
        "economy": 68.1,
        "finance": 75.3,
        "geopolitics": 80.2,
        "energy": 70.4,
        "society": 65.0,
    },
    updated_at=_dt("2026-02-11T20:00:00Z"),
)

DECISION_WEATHER = DecisionWeatherResponse(
    value=64.3,
    status="yellow",
    trend_7d=1.8,
    volatility_penalty=12.0,
    updated_at=_dt("2026-02-11T20:00:00Z"),
)

DOMAINS: list[DomainResponse] = [
    DomainResponse(
        id="economy",
        name="Economy",
        indicators=["inflation_pressure", "consumer_stress", "job_market_tightness", "growth_momentum"],
    ),
    DomainResponse(
        id="finance",
        name="Finance",
        indicators=["systemic_risk", "market_volatility", "financial_stress", "capital_flow"],
    ),
    DomainResponse(
        id="geopolitics",
        name="Geopolitics",
        indicators=["geopolitical_tension", "global_stability", "supply_chain_pressure"],
    ),
    DomainResponse(
        id="energy",
        name="Energy and Resources",
        indicators=["energy_stress", "resource_availability", "climate_impact"],
    ),
    DomainResponse(
        id="society",
        name="Society and Technology",
        indicators=["social_sentiment", "trust_stability", "ai_disruption", "innovation_momentum"],
    ),
]

ALLOWED_HISTORY_RANGES = {"7d": 7, "30d": 30, "90d": 90}


def list_indicators() -> list[IndicatorDetail]:
    return list(INDICATORS.values())


def get_indicator(indicator_id: str) -> IndicatorDetail:
    indicator = INDICATORS.get(indicator_id)
    if indicator is None:
        raise HTTPException(status_code=404, detail=f"Indicator '{indicator_id}' not found")
    return indicator


def get_indicator_history(indicator_id: str, range_window: str) -> list[IndicatorHistoryPoint]:
    if range_window not in ALLOWED_HISTORY_RANGES:
        allowed = ", ".join(sorted(ALLOWED_HISTORY_RANGES))
        raise HTTPException(status_code=400, detail=f"Invalid range '{range_window}'. Allowed: {allowed}")

    history = INDICATOR_HISTORY.get(indicator_id)
    if history is None:
        raise HTTPException(status_code=404, detail=f"No history for indicator '{indicator_id}'")

    points_limit = ALLOWED_HISTORY_RANGES[range_window]
    return history[-points_limit:]


def get_gsi() -> GSIResponse:
    return GSI


def get_decision_weather() -> DecisionWeatherResponse:
    return DECISION_WEATHER


def list_domains() -> list[DomainResponse]:
    return DOMAINS


def indicator_update_event(indicator_id: str) -> dict[str, Any]:
    indicator = get_indicator(indicator_id)
    return {
        "type": "indicator_update",
        "indicator_id": indicator.id,
        "value": indicator.value,
        "status": indicator.status,
        "updated_at": indicator.updated_at.isoformat(),
    }


def radio_highlight_event(indicator_id: str, timestamp: float) -> dict[str, Any]:
    return {
        "type": "radio_highlight",
        "indicator_id": indicator_id,
        "timestamp": timestamp,
    }
