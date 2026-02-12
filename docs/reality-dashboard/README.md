# Reality Dashboard - System Documentation Pack

This directory contains a complete, implementation-ready documentation pack for the Reality Dashboard platform.

## Goal

Reality Dashboard is an automated "world orientation" system that:

- ingests data from multiple external sources,
- transforms and validates data through ETL,
- computes 20 domain indicators,
- aggregates them into Global Stress Index (GSI) and Decision Weather Index (DWI),
- exposes data through REST + WebSocket APIs,
- powers a dashboard UI,
- integrates with live/replay radio highlights,
- enables context-bound user comments.

This is not a news portal. It is an automated world-state model.

## Document map (A-G)

- `01-system-architecture.md` - high-level system architecture and requirements.
- `A-cloud-ai-architecture-prompt.txt` - cloud AI-ready architecture prompt.
- `B-api-spec.md` - REST + WebSocket API specification.
- `C-indicators/` - indicator schema and starter definitions.
- `D-mvp-implementation-plan.md` - MVP rollout plan (30-60 days).
- `E-database-ddl.sql` - PostgreSQL schema draft.
- `F-backend-project-layout.md` - backend module/folder blueprint.
- `G-frontend-project-layout.md` - frontend module/folder blueprint.

## Suggested immediate implementation order

1. Apply database schema (`E-database-ddl.sql`) in a dev environment.
2. Build ETL ingestion jobs for a small initial source set.
3. Implement indicator engine for 6 core indicators first.
4. Expose REST endpoints and baseline WebSocket stream.
5. Build dashboard tiles + detail page.
6. Add radio highlights and comments.
7. Expand to full 20 indicators.
