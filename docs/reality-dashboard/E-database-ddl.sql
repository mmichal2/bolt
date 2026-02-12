-- Reality Dashboard - PostgreSQL DDL (MVP Draft)
-- Assumes PostgreSQL 14+.

BEGIN;

-- -----------------------------
-- Enums
-- -----------------------------
CREATE TYPE indicator_status AS ENUM ('green', 'yellow', 'red');
CREATE TYPE comment_status AS ENUM ('visible', 'pending_moderation', 'hidden', 'rejected');

-- -----------------------------
-- Core dimensions
-- -----------------------------
CREATE TABLE domains (
  id              VARCHAR(64) PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE indicators (
  id              VARCHAR(64) PRIMARY KEY,
  name            VARCHAR(255) NOT NULL,
  domain_id       VARCHAR(64) NOT NULL REFERENCES domains(id),
  description     TEXT,
  methodology     JSONB NOT NULL DEFAULT '{}'::JSONB,
  interpretation  TEXT,
  limitations     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE domain_indicator_map (
  domain_id       VARCHAR(64) NOT NULL REFERENCES domains(id),
  indicator_id    VARCHAR(64) NOT NULL REFERENCES indicators(id),
  PRIMARY KEY (domain_id, indicator_id)
);

-- -----------------------------
-- Current state snapshots
-- -----------------------------
CREATE TABLE indicator_current (
  indicator_id        VARCHAR(64) PRIMARY KEY REFERENCES indicators(id),
  value               DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status              indicator_status NOT NULL,
  trend_7d            DOUBLE PRECISION,
  trend_30d           DOUBLE PRECISION,
  trend_90d           DOUBLE PRECISION,
  volatility          DOUBLE PRECISION,
  raw_snapshot        JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at          TIMESTAMPTZ NOT NULL
);

CREATE TABLE indicator_history (
  id                  BIGSERIAL PRIMARY KEY,
  indicator_id        VARCHAR(64) NOT NULL REFERENCES indicators(id),
  ts                  TIMESTAMPTZ NOT NULL,
  value               DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status              indicator_status NOT NULL,
  volatility          DOUBLE PRECISION,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (indicator_id, ts)
);

CREATE INDEX idx_indicator_history_indicator_ts
  ON indicator_history (indicator_id, ts DESC);

CREATE TABLE gsi_current (
  id                  SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  value               DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status              indicator_status NOT NULL,
  trend_7d            DOUBLE PRECISION,
  volatility          DOUBLE PRECISION,
  domain_scores       JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at          TIMESTAMPTZ NOT NULL
);

CREATE TABLE decision_weather_current (
  id                  SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  value               DOUBLE PRECISION NOT NULL CHECK (value >= 0 AND value <= 100),
  status              indicator_status NOT NULL,
  trend_7d            DOUBLE PRECISION,
  volatility_penalty  DOUBLE PRECISION,
  updated_at          TIMESTAMPTZ NOT NULL
);

-- -----------------------------
-- Community layer
-- -----------------------------
CREATE TABLE users (
  id                  VARCHAR(64) PRIMARY KEY,
  handle              VARCHAR(64) NOT NULL UNIQUE,
  reputation          DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE comments (
  id                  BIGSERIAL PRIMARY KEY,
  indicator_id        VARCHAR(64) NOT NULL REFERENCES indicators(id),
  user_id             VARCHAR(64) NOT NULL REFERENCES users(id),
  text                TEXT NOT NULL,
  score               DOUBLE PRECISION NOT NULL DEFAULT 0,
  status              comment_status NOT NULL DEFAULT 'pending_moderation',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_indicator_created_at
  ON comments (indicator_id, created_at DESC);

CREATE INDEX idx_comments_status_created_at
  ON comments (status, created_at DESC);

-- -----------------------------
-- Radio layer
-- -----------------------------
CREATE TABLE radio_events (
  id                  BIGSERIAL PRIMARY KEY,
  indicator_id        VARCHAR(64) NOT NULL REFERENCES indicators(id),
  stream_timestamp_s  DOUBLE PRECISION NOT NULL CHECK (stream_timestamp_s >= 0),
  highlight           BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_radio_events_indicator_ts
  ON radio_events (indicator_id, stream_timestamp_s);

-- -----------------------------
-- Ingestion observability
-- -----------------------------
CREATE TABLE ingestion_runs (
  id                  BIGSERIAL PRIMARY KEY,
  source_name         VARCHAR(255) NOT NULL,
  source_type         VARCHAR(32) NOT NULL,
  started_at          TIMESTAMPTZ NOT NULL,
  finished_at         TIMESTAMPTZ,
  success             BOOLEAN,
  records_fetched     INTEGER NOT NULL DEFAULT 0,
  error_message       TEXT
);

CREATE INDEX idx_ingestion_runs_started_at
  ON ingestion_runs (started_at DESC);

COMMIT;
