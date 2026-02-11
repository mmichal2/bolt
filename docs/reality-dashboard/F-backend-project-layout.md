# Backend Blueprint (FastAPI-oriented)

```text
backend/
  app/
    main.py
    config.py
    dependencies.py
    api/
      __init__.py
      router.py
      indicators.py
      gsi.py
      decision_weather.py
      domains.py
      comments.py
      radio.py
      websocket.py
    core/
      db.py
      cache.py
      security.py
      logging.py
      telemetry.py
    models/
      domain.py
      indicator.py
      indicator_current.py
      indicator_history.py
      gsi.py
      decision_weather.py
      comment.py
      user.py
      radio_event.py
      ingestion_run.py
    schemas/
      indicator.py
      gsi.py
      decision_weather.py
      domain.py
      comment.py
      websocket_events.py
    services/
      indicators_engine/
        __init__.py
        orchestrator.py
        common.py
        economy.py
        finance.py
        geopolitics.py
        energy.py
        society.py
        meta.py
      etl/
        __init__.py
        base.py
        fetch_cpi.py
        fetch_markets.py
        fetch_geopolitics.py
        fetch_energy.py
        fetch_sentiment.py
        normalize.py
      comments_service.py
      radio_service.py
      alerts_service.py
    tasks/
      scheduler.py
      ingest_all.py
      recalc_indicators.py
      recalc_gsi.py
      recalc_decision_weather.py
  tests/
    test_indicators_api.py
    test_engine_core.py
    test_comments_api.py
```

## API routes (MVP)

- `GET /api/v1/indicators`
- `GET /api/v1/indicators/{id}`
- `GET /api/v1/indicators/{id}/history`
- `GET /api/v1/gsi`
- `GET /api/v1/decision-weather`
- `GET /api/v1/domains`
- `GET /api/v1/indicators/{id}/comments`
- `POST /api/v1/indicators/{id}/comments`
- `GET /ws/stream` (WebSocket)

## Service boundaries

- `services/etl/*`:
  - source access, retries, validation, normalization.
- `services/indicators_engine/*`:
  - deterministic signal calculation on normalized data.
- `services/comments_service.py`:
  - moderation, scoring, persistence.
- `services/radio_service.py`:
  - timestamp highlight handling and broadcast.
- `services/alerts_service.py`:
  - trigger conditions from status/trend/volatility shifts.

## Recommended execution model

- Scheduled ETL and recalc tasks via:
  - APScheduler (simple self-hosted) or
  - external scheduler invoking task runners.
- API app remains stateless.
- Redis used for:
  - response caching,
  - pub/sub for websocket fan-out,
  - short-lived indicator update queues.
