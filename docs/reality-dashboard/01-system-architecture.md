# Reality Dashboard - High-Level Architecture

## 1. System purpose

Reality Dashboard is a world-orientation platform, not a content portal.

It continuously:

1. ingests multi-source data,
2. processes and normalizes data,
3. computes 20 indicators,
4. aggregates GSI and DWI,
5. serves data via API,
6. powers dashboard and radio integrations,
7. supports indicator-level discussion.

## 2. Architecture overview

```text
External Data Sources (API, markets, OSINT, climate, text)
    |
RAW DATA INGESTION
    |
ETL / DATA PIPELINE (RAW -> CLEAN -> NORMALIZED -> INDICATOR_READY)
    |
INDICATOR ENGINE (20 indicators + GSI + DWI)
    |
DATA API (REST + WebSocket)
    |--------------------|--------------------|
    |                    |                    |
Reality UI          Radio Engine         Social Layer
dashboard           live + replay        indicator comments
```

## 3. Module responsibilities

### 3.1 RAW DATA INGESTION

- scheduled jobs (cron/serverless),
- retries and backoff,
- source-level validation,
- ingestion run logs and error capture.

### 3.2 ETL / DATA PIPELINE

- cleaning and schema validation,
- unit standardization,
- transformations and derived values,
- aggregation into indicator-ready structures.

### 3.3 INDICATOR ENGINE

- compute 20 domain indicators,
- compute Global Stress Index (GSI),
- compute Decision Weather Index (DWI),
- compute trend and volatility windows,
- apply status logic (green/yellow/red),
- raise alerts on significant transitions.

### 3.4 DATA API

- REST for snapshot and history access,
- WebSocket for real-time updates and radio highlight events,
- JSON as primary transport format.

### 3.5 RADIO ENGINE

- HLS-compatible streaming,
- live and replay handling,
- timestamp-to-indicator mapping,
- highlight event publication.

### 3.6 SOCIAL LAYER

- comments attached to indicators only,
- moderation and spam controls,
- user reputation scoring and filtering.

## 4. Core data models

- Indicator
- Global Stress Index (GSI)
- Decision Weather
- Radio Event
- Comment

Detailed structures are in `B-api-spec.md` and `E-database-ddl.sql`.

## 5. Indicator domains

- Economy
- Finance
- Geopolitics
- Energy and resources
- Society and technology
- Meta aggregates (GSI, DWI)

Source indicator catalog: `C-indicators/definitions.catalog.json`.

## 6. Non-functional requirements

### Scalability

- horizontal autoscaling,
- Redis caching,
- CDN for static frontend assets.

### Security

- OAuth2/JWT flows,
- rate limiting,
- audit logs,
- encryption in transit and at rest.

### Monitoring

- metrics (Prometheus/OpenTelemetry),
- dashboards (Grafana),
- ETL error and staleness alerts.

### Availability

- target uptime >= 99.9%,
- API and worker redundancy,
- backup and restore automation.

## 7. Cloud-neutral deployment targets

Deployable on AWS, Azure, or GCP with:

- containerized backend,
- scheduled/serverless ETL workers,
- PostgreSQL + Redis + object storage,
- API gateway + CDN + WebSocket gateway.
