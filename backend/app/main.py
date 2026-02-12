from fastapi import FastAPI

from backend.app.api import websocket
from backend.app.api.router import api_router


app = FastAPI(
    title="Reality Dashboard API",
    version="0.1.0",
    description="MVP API for indicators, aggregates, and streaming events.",
)

app.include_router(api_router, prefix="/api/v1")
app.include_router(websocket.router)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}
