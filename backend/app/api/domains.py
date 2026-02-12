from fastapi import APIRouter

from backend.app.schemas import DomainResponse
from backend.app.services import mock_data


router = APIRouter(tags=["domains"])


@router.get("/domains", response_model=list[DomainResponse])
def get_domains() -> list[DomainResponse]:
    return mock_data.list_domains()
