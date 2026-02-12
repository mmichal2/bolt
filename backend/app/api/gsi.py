from fastapi import APIRouter

from backend.app.schemas import GSIResponse
from backend.app.services import mock_data


router = APIRouter(tags=["aggregates"])


@router.get("/gsi", response_model=GSIResponse)
def get_gsi() -> GSIResponse:
    return mock_data.get_gsi()
