# Reality Dashboard Backend (MVP skeleton)

This backend is a FastAPI-based MVP skeleton implementing core read APIs with in-memory mock data.

## Implemented endpoints

- `GET /health`
- `GET /api/v1/indicators`
- `GET /api/v1/indicators/{id}`
- `GET /api/v1/indicators/{id}/history?range=7d|30d|90d`
- `GET /api/v1/gsi`
- `GET /api/v1/decision-weather`
- `GET /api/v1/domains`
- `GET /ws/stream` (WebSocket with initial demo events + heartbeat)

## Local run

```bash
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

Then open:

- `http://localhost:8000/docs`

## Notes

- This is a mock-data implementation intended as the next step after system documentation.
- Data source integration (ETL + database) should replace `backend/app/services/mock_data.py`.
