# Reality Dashboard MVP Plan (30-60 days)

## Phase 1 (week 1-2): Data foundation

- Design PostgreSQL schema for:
  - raw ingestion records,
  - normalized signal tables,
  - indicator snapshots and history.
- Implement RAW ingestion for at least 1 source per domain:
  - economy,
  - finance,
  - geopolitics,
  - energy/resources,
  - society/technology.
- Implement baseline ETL:
  - validation,
  - cleaning,
  - normalization to common 0-100 scale.
- Add retries, structured logs, and failure alert hooks.

## Phase 2 (week 3-4): Indicator engine core

- Implement 6 core indicators:
  - inflation_pressure,
  - systemic_risk,
  - geopolitical_tension,
  - energy_stress,
  - global_stress_index,
  - decision_weather.
- Add trend computation (7d, 30d, 90d) and volatility.
- Add status assignment (green/yellow/red).
- Persist all outputs into current + history tables.

## Phase 3 (week 5): API + baseline dashboard

- Implement REST API:
  - `/api/v1/indicators`,
  - `/api/v1/indicators/{id}`,
  - `/api/v1/indicators/{id}/history`,
  - `/api/v1/gsi`,
  - `/api/v1/decision-weather`,
  - `/api/v1/domains`.
- Implement initial UI:
  - indicator tile grid,
  - GSI + DWI cards,
  - indicator detail view with chart.
- Deploy to staging.

## Phase 4 (week 6): Radio + highlight events

- Integrate audio player (start with replay if needed).
- Add WebSocket endpoint for:
  - indicator updates,
  - radio highlight events.
- Add indicator tile highlighting during radio timeline events.

## Phase 5 (week 7-8): Community layer MVP

- Add comments by indicator.
- Add moderation rules:
  - length checks,
  - spam filters,
  - tone thresholds.
- Add initial user reputation scoring.

## Phase 6 (continuous): Expansion and hardening

- Expand from 6 to full 20 indicators.
- Backtest normalization and threshold logic.
- Improve cache strategy and event fan-out.
- Add SLO-based monitoring and reliability automation.

## Definition of Done (MVP)

- 6 core indicators operational on schedule.
- API stable and documented.
- Dashboard shows live computed values.
- Radio highlight integration functional.
- Indicator-level comments working with moderation.
