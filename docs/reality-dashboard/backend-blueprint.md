# Reality Dashboard - Backend Blueprint

## Sugerowany stack

- Python 3.12
- FastAPI
- SQLAlchemy + Alembic
- Pydantic v2
- Redis (cache + pub/sub)
- Celery / RQ / APScheduler (zadania cykliczne)

## Struktura katalogow

```text
backend/
  app/
    main.py
    config.py
    api/
      __init__.py
      indicators.py
      gsi.py
      decision_weather.py
      domains.py
      comments.py
      alerts.py
      radio.py
      ws.py
    core/
      db.py
      logging.py
      security.py
      rate_limit.py
    models/
      domain.py
      indicator.py
      indicator_history.py
      gsi_snapshot.py
      decision_weather_snapshot.py
      user.py
      comment.py
      radio_event.py
      alert.py
    schemas/
      indicator.py
      gsi.py
      decision_weather.py
      domain.py
      comment.py
      alert.py
      radio_event.py
    services/
      indicator_engine/
        __init__.py
        gsi.py
        decision_weather.py
        economy.py
        finance.py
        geopolitics.py
        energy.py
        society.py
      etl/
        __init__.py
        fetch_cpi.py
        fetch_markets.py
        fetch_geopolitics.py
        fetch_energy.py
        fetch_sentiment.py
        normalize.py
      comments_service.py
      moderation_service.py
      radio_service.py
      alert_service.py
    tasks/
      scheduler.py
      recalc_indicators.py
      recalc_gsi.py
      recalc_decision_weather.py
      fetch_all_sources.py
```

## Endpointy (FastAPI)

- `GET /api/v1/indicators`
- `GET /api/v1/indicators/{id}`
- `GET /api/v1/indicators/{id}/history`
- `GET /api/v1/gsi`
- `GET /api/v1/decision-weather`
- `GET /api/v1/domains`
- `GET /api/v1/alerts`
- `GET /api/v1/radio/events`
- `GET /api/v1/indicators/{id}/comments`
- `POST /api/v1/indicators/{id}/comments`
- `GET /ws/stream` (WebSocket)

## Przeplyw danych

1. Scheduler uruchamia `fetch_all_sources`.
2. ETL waliduje i normalizuje dane (`RAW -> CLEAN -> NORMALIZED`).
3. Indicator engine liczy wskazniki i zapisuje snapshoty.
4. Alert service generuje alerty przy przekroczeniu progow.
5. WS publikuje eventy `indicator_update`, `radio_highlight`, `alert_created`.

## Minimalne zasady bezpieczenstwa

- OAuth2/JWT dla endpointow write.
- Rate limiting per token/IP.
- Audit log dla ETL, moderacji i zmian statusow.
- Input validation + sanitization (komentarze i payloady).

## Monitoring

- Prometheus metrics:
  - czas ETL,
  - liczba bledow fetch,
  - opoznienie przeliczen wskaznikow,
  - liczba reconnectow WS.
- Dashboard Grafana + alerty dla:
  - stale data,
  - error ratio > prog,
  - brak nowych snapshotow.
