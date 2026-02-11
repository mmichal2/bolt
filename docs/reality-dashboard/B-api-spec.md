# Reality Dashboard API Specification

Base path: `/api/v1`

## REST Endpoints

### GET /indicators

Returns all current indicators.

Response `200`:

```json
[
  {
    "id": "inflation_pressure",
    "name": "Inflation Pressure Index",
    "domain": "economy",
    "value": 68.3,
    "status": "yellow",
    "trend_7d": 2.1,
    "trend_30d": 5.4,
    "volatility": 12.3,
    "updated_at": "2026-02-11T20:00:00Z"
  }
]
```

### GET /indicators/{id}

Returns detailed data for one indicator.

Response `200`:

```json
{
  "id": "inflation_pressure",
  "name": "Inflation Pressure Index",
  "domain": "economy",
  "value": 68.3,
  "status": "yellow",
  "trend_7d": 2.1,
  "trend_30d": 5.4,
  "volatility": 12.3,
  "raw_data": {},
  "methodology": {},
  "interpretation": "High inflation pressure remains present.",
  "limitations": "Asset inflation and fiscal lag are partially represented.",
  "updated_at": "2026-02-11T20:00:00Z"
}
```

### GET /indicators/{id}/history?range=30d

Returns time-series points for one indicator.

Response `200`:

```json
{
  "id": "inflation_pressure",
  "points": [
    { "timestamp": "2026-01-12T00:00:00Z", "value": 61.2 },
    { "timestamp": "2026-01-13T00:00:00Z", "value": 63.5 }
  ]
}
```

### GET /gsi

Returns global stress aggregate.

Response `200`:

```json
{
  "value": 72.4,
  "status": "red",
  "trend_7d": 3.2,
  "volatility": 10.1,
  "domain_scores": {
    "economy": 68.1,
    "finance": 75.3,
    "geopolitics": 80.2,
    "energy": 70.4,
    "society": 65.0
  },
  "updated_at": "2026-02-11T20:00:00Z"
}
```

### GET /decision-weather

Returns decision-weather aggregate.

Response `200`:

```json
{
  "value": 64.3,
  "status": "yellow",
  "trend_7d": 1.8,
  "volatility_penalty": 12.0,
  "updated_at": "2026-02-11T20:00:00Z"
}
```

### GET /domains

Returns domains with assigned indicator IDs.

Response `200`:

```json
[
  {
    "id": "economy",
    "name": "Economy",
    "indicators": ["inflation_pressure", "consumer_stress", "job_market_tightness", "growth_momentum"]
  }
]
```

### GET /indicators/{id}/comments

Returns comments attached to indicator `{id}`.

Response `200`:

```json
[
  {
    "id": "cmt_123",
    "user_id": "usr_1",
    "text": "This looks like early stagflation pressure.",
    "score": 0.82,
    "created_at": "2026-02-11T19:00:00Z"
  }
]
```

### POST /indicators/{id}/comments

Creates a comment attached to indicator `{id}`.

Request body:

```json
{
  "text": "My comment..."
}
```

Response `201`:

```json
{
  "id": "cmt_456",
  "status": "pending_moderation"
}
```

## WebSocket Stream

Endpoint: `/ws/stream`

### Event: indicator_update

```json
{
  "type": "indicator_update",
  "indicator_id": "inflation_pressure",
  "value": 68.3,
  "status": "yellow",
  "updated_at": "2026-02-11T20:00:00Z"
}
```

### Event: radio_highlight

```json
{
  "type": "radio_highlight",
  "indicator_id": "systemic_risk",
  "timestamp": 123.45
}
```
