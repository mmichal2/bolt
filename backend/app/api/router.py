from fastapi import APIRouter

from backend.app.api import decision_weather, domains, gsi, indicators


api_router = APIRouter()
api_router.include_router(indicators.router)
api_router.include_router(gsi.router)
api_router.include_router(decision_weather.router)
api_router.include_router(domains.router)
