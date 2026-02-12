from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


Status = Literal["green", "yellow", "red"]


class IndicatorSummary(BaseModel):
    id: str
    name: str
    domain: str
    value: float = Field(ge=0, le=100)
    status: Status
    trend_7d: float
    trend_30d: float
    volatility: float = Field(ge=0)
    updated_at: datetime


class IndicatorDetail(IndicatorSummary):
    raw_data: dict[str, Any]
    methodology: dict[str, Any]
    interpretation: str
    limitations: str


class IndicatorHistoryPoint(BaseModel):
    timestamp: datetime
    value: float = Field(ge=0, le=100)


class IndicatorHistoryResponse(BaseModel):
    id: str
    points: list[IndicatorHistoryPoint]


class GSIResponse(BaseModel):
    value: float = Field(ge=0, le=100)
    status: Status
    trend_7d: float
    volatility: float = Field(ge=0)
    domain_scores: dict[str, float]
    updated_at: datetime


class DecisionWeatherResponse(BaseModel):
    value: float = Field(ge=0, le=100)
    status: Status
    trend_7d: float
    volatility_penalty: float = Field(ge=0)
    updated_at: datetime


class DomainResponse(BaseModel):
    id: str
    name: str
    indicators: list[str]
