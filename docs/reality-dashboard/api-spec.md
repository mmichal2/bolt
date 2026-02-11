# Reality Dashboard API Specification (REST + WebSocket)

Base URL: `/api/v1`

## 1. GET /indicators

Opis: Zwraca liste wszystkich wskaznikow.

Response `200 OK`:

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

## 2. GET /indicators/{id}

Opis: Zwraca szczegoly konkretnego wskaznika.

Response `200 OK`:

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
  "interpretation": "Wysoka presja inflacyjna w kluczowych komponentach koszyka.",
  "limitations": "Brak pelnej obserwowalnosci inflacji aktywow.",
  "updated_at": "2026-02-11T20:00:00Z"
}
```

## 3. GET /indicators/{id}/history?range=30d

Opis: Zwraca historie wskaznika dla zadanego zakresu (`7d`, `30d`, `90d`, `1y`).

Response `200 OK`:

```json
{
  "id": "inflation_pressure",
  "range": "30d",
  "points": [
    { "timestamp": "2026-01-12T20:00:00Z", "value": 61.2 },
    { "timestamp": "2026-01-13T20:00:00Z", "value": 63.5 }
  ]
}
```

## 4. GET /gsi

Opis: Zwraca Global Stress Index.

Response `200 OK`:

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

## 5. GET /decision-weather

Opis: Zwraca Decision Weather Index.

Response `200 OK`:

```json
{
  "value": 64.3,
  "status": "yellow",
  "trend_7d": 1.8,
  "volatility_penalty": 12.0,
  "updated_at": "2026-02-11T20:00:00Z"
}
```

## 6. GET /domains

Opis: Zwraca liste domen i przypisanych wskaznikow.

Response `200 OK`:

```json
[
  {
    "id": "economy",
    "name": "Economy",
    "indicators": [
      "inflation_pressure",
      "consumer_stress",
      "job_market_tightness",
      "growth_momentum"
    ]
  }
]
```

## 7. GET /indicators/{id}/comments

Opis: Zwraca komentarze przypiete do wskaznika.

Response `200 OK`:

```json
[
  {
    "id": "cmt_123",
    "user_id": "usr_1",
    "text": "To wyglada jak poczatek stagflacji.",
    "score": 0.82,
    "created_at": "2026-02-11T19:00:00Z",
    "status": "visible"
  }
]
```

## 8. POST /indicators/{id}/comments

Opis: Dodaje komentarz przypiety do wskaznika.

Request body:

```json
{
  "text": "Moj komentarz..."
}
```

Response `201 Created`:

```json
{
  "id": "cmt_456",
  "status": "pending_moderation"
}
```

## 9. GET /alerts

Opis: Zwraca aktywne alerty systemu.

Response `200 OK`:

```json
[
  {
    "id": "alt_1",
    "indicator_id": "systemic_risk",
    "severity": "high",
    "message": "Szybki wzrost ryzyka systemowego > +8 pkt/7d",
    "created_at": "2026-02-11T19:45:00Z"
  }
]
```

## 10. GET /radio/events

Opis: Zwraca eventy highlightow dla aktualnej audycji/replay.

Response `200 OK`:

```json
[
  {
    "timestamp": 123.45,
    "indicator_id": "systemic_risk",
    "highlight": true
  }
]
```

---

## WebSocket

Endpoint: `/ws/stream`

Typy eventow:

### indicator_update

```json
{
  "type": "indicator_update",
  "indicator_id": "inflation_pressure",
  "value": 68.3,
  "status": "yellow",
  "updated_at": "2026-02-11T20:00:00Z"
}
```

### radio_highlight

```json
{
  "type": "radio_highlight",
  "indicator_id": "systemic_risk",
  "timestamp": 123.45
}
```

### alert_created

```json
{
  "type": "alert_created",
  "alert_id": "alt_1",
  "indicator_id": "systemic_risk",
  "severity": "high",
  "message": "Szybki wzrost ryzyka systemowego > +8 pkt/7d",
  "created_at": "2026-02-11T19:45:00Z"
}
```

## Uwagi implementacyjne

- JSON snake_case dla wszystkich kluczy.
- `status` enum: `green | yellow | red`.
- API powinno wspierac ETag/Cache-Control dla endpointow odczytowych.
- WebSocket powinien wspierac heartbeat i reconnect strategy po stronie klienta.
