-- Reality Dashboard - PostgreSQL DDL (MVP sketch)

CREATE TABLE domains (
  id              VARCHAR(64) PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  description     TEXT
);

CREATE TABLE indicators (
  id              VARCHAR(64) PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  domain          VARCHAR(64) NOT NULL REFERENCES domains(id),
  value           DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status          VARCHAR(16) NOT NULL CHECK (status IN ('green', 'yellow', 'red')),
  trend_7d        DOUBLE PRECISION,
  trend_30d       DOUBLE PRECISION,
  volatility      DOUBLE PRECISION,
  raw_snapshot    JSONB,
  methodology     JSONB,
  interpretation  TEXT,
  limitations     TEXT,
  updated_at      TIMESTAMPTZ NOT NULL
);

CREATE TABLE indicator_history (
  id              BIGSERIAL PRIMARY KEY,
  indicator_id    VARCHAR(64) NOT NULL REFERENCES indicators(id),
  ts              TIMESTAMPTZ NOT NULL,
  value           DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status          VARCHAR(16) CHECK (status IN ('green', 'yellow', 'red')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_indicator_history_indicator_ts
  ON indicator_history (indicator_id, ts DESC);

CREATE TABLE users (
  id              VARCHAR(64) PRIMARY KEY,
  handle          VARCHAR(64) NOT NULL UNIQUE,
  reputation      DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE comments (
  id              BIGSERIAL PRIMARY KEY,
  indicator_id    VARCHAR(64) NOT NULL REFERENCES indicators(id),
  user_id         VARCHAR(64) NOT NULL REFERENCES users(id),
  text            TEXT NOT NULL CHECK (char_length(text) BETWEEN 1 AND 4000),
  score           DOUBLE PRECISION NOT NULL DEFAULT 0,
  status          VARCHAR(32) NOT NULL DEFAULT 'visible'
                  CHECK (status IN ('visible', 'pending_moderation', 'hidden', 'rejected')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_comments_indicator_created
  ON comments (indicator_id, created_at DESC);

CREATE TABLE radio_events (
  id              BIGSERIAL PRIMARY KEY,
  indicator_id    VARCHAR(64) NOT NULL REFERENCES indicators(id),
  timestamp_sec   DOUBLE PRECISION NOT NULL CHECK (timestamp_sec >= 0),
  highlight       BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_radio_events_indicator_ts
  ON radio_events (indicator_id, timestamp_sec);

CREATE TABLE gsi_snapshots (
  id              BIGSERIAL PRIMARY KEY,
  value           DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status          VARCHAR(16) NOT NULL CHECK (status IN ('green', 'yellow', 'red')),
  trend_7d        DOUBLE PRECISION,
  volatility      DOUBLE PRECISION,
  domain_scores   JSONB NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE decision_weather_snapshots (
  id                  BIGSERIAL PRIMARY KEY,
  value               DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status              VARCHAR(16) NOT NULL CHECK (status IN ('green', 'yellow', 'red')),
  trend_7d            DOUBLE PRECISION,
  volatility_penalty  DOUBLE PRECISION,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
