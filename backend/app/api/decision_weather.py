from fastapi import APIRouter

from backend.app.schemas import DecisionWeatherResponse
from backend.app.services import mock_data


router = APIRouter(tags=["aggregates"])


@router.get("/decision-weather", response_model=DecisionWeatherResponse)
def get_decision_weather() -> DecisionWeatherResponse:
    return mock_data.get_decision_weather()
