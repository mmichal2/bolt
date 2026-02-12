import asyncio
from datetime import datetime, timezone

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from backend.app.services import mock_data


router = APIRouter(tags=["stream"])


@router.websocket("/ws/stream")
async def stream_events(websocket: WebSocket) -> None:
    await websocket.accept()

    await websocket.send_json(mock_data.indicator_update_event("inflation_pressure"))
    await websocket.send_json(mock_data.radio_highlight_event("systemic_risk", timestamp=123.45))

    try:
        while True:
            await asyncio.sleep(15)
            await websocket.send_json(
                {
                    "type": "heartbeat",
                    "timestamp": datetime.now(timezone.utc).isoformat(),
                }
            )
    except WebSocketDisconnect:
        return
