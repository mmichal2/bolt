# Reality Dashboard - Dokumentacja systemowa

Ten katalog zawiera komplet artefaktow projektowych dla systemu **Reality Dashboard**: od architektury i API, po modele danych, plan MVP, DDL oraz szkice backendu i frontendu.

## Cel systemu

Reality Dashboard to system orientacji w rzeczywistosci, ktory:

- pobiera dane z wielu zrodel,
- przetwarza je automatycznie,
- buduje 20 wskaznikow opisujacych stan swiata,
- agreguje je do **Global Stress Index (GSI)** i **Decision Weather Index (DWI)**,
- udostepnia dane przez REST API i WebSocket,
- prezentuje je w dashboardzie,
- synchronizuje highlighty z radiem live/replay,
- umozliwia kontekstowe komentarze przypiete do wskaznikow.

To nie jest portal newsowy - to operacyjny model rzeczywistosci aktualizowany automatycznie.

## Architektura wysokiego poziomu

```text
                +--------------------------+
                |  Zewnetrzne zrodla danych|
                |  (API, rynki, OSINT)     |
                +-------------+------------+
                              |
                    RAW DATA INGESTION
                              |
                +-------------v------------+
                |  ETL / DATA PIPELINE     |
                |  (walidacja, normalizacja)|
                +-------------+------------+
                              |
                    INDICATOR ENGINE
                              |
                +-------------v------------+
                |  20 wskaznikow domenowych|
                |  + GSI + Decision Weather|
                +-------------+------------+
                              |
                           DATA API
        +---------------------+---------------------+
        |                     |                     |
+-------v------+   +----------v---------+   +------v-------+
| Reality UI    |   | Radio Engine       |   | Social Layer |
| (dashboard)   |   | (live + replay)    |   | (komentarze) |
+--------------+   +--------------------+   +--------------+
```

## Zawartosc katalogu

- `architecture-prompt.txt` - gotowy prompt architektury dla Cloud AI.
- `api-spec.md` - specyfikacja REST i WebSocket.
- `indicator-schema.json` - schemat pojedynczej definicji wskaznika.
- `indicator-definitions.json` - 20 definicji wskaznikow (domenowe + meta).
- `mvp-plan.md` - plan wdrozenia 30-60 dni.
- `database-ddl.sql` - szkic DDL dla PostgreSQL.
- `backend-blueprint.md` - struktura i moduly backendu.
- `frontend-blueprint.md` - struktura i modularyzacja frontendu.

## Zakres funkcjonalny

1. **Raw Data Ingestion**  
   Harmonogramowane pobieranie danych (API, rynki, OSINT, scraping), retry, walidacja i logowanie.

2. **ETL / Data Pipeline**  
   Przeplyw danych: `RAW -> CLEAN -> NORMALIZED -> INDICATOR_READY`.

3. **Indicator Engine**  
   Liczenie 20 wskaznikow, trendow, zmiennosci, statusow (green/yellow/red), alertow, GSI i DWI.

4. **Data API**  
   REST + WebSocket do odczytu stanu i streamowania eventow.

5. **Radio Engine**  
   Streaming audio (HLS), replay, mapowanie timestampow na wskazniki, highlight eventy.

6. **Social Layer**  
   Komentarze przypiete do wskaznikow, moderacja algorytmiczna, reputacja.

## Wymagania niefunkcjonalne (skrót)

- Skalowalnosc: autoscaling, cache Redis, CDN.
- Bezpieczenstwo: OAuth2, rate limiting, audit logs, szyfrowanie.
- Monitoring: Prometheus, Grafana, alerty ETL.
- Dostepnosc: 99.9% uptime, redundancja API, backupy.
