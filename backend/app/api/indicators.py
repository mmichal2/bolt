from fastapi import APIRouter, Query

from backend.app.schemas import IndicatorDetail, IndicatorHistoryResponse, IndicatorSummary
from backend.app.services import mock_data


router = APIRouter(prefix="/indicators", tags=["indicators"])


@router.get("", response_model=list[IndicatorSummary])
def get_indicators() -> list[IndicatorSummary]:
    items = mock_data.list_indicators()
    return [
        IndicatorSummary(
            id=item.id,
            name=item.name,
            domain=item.domain,
            value=item.value,
            status=item.status,
            trend_7d=item.trend_7d,
            trend_30d=item.trend_30d,
            volatility=item.volatility,
            updated_at=item.updated_at,
        )
        for item in items
    ]


@router.get("/{indicator_id}", response_model=IndicatorDetail)
def get_indicator(indicator_id: str) -> IndicatorDetail:
    return mock_data.get_indicator(indicator_id)


@router.get("/{indicator_id}/history", response_model=IndicatorHistoryResponse)
def get_indicator_history(
    indicator_id: str,
    range: str = Query(default="30d", description="Allowed values: 7d, 30d, 90d"),  # noqa: A002
) -> IndicatorHistoryResponse:
    points = mock_data.get_indicator_history(indicator_id, range)
    return IndicatorHistoryResponse(id=indicator_id, points=points)
