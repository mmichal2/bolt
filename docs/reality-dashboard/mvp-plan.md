# Reality Dashboard - Plan wdrozenia MVP (30-60 dni)

## Faza 1 (tydzien 1-2): Fundament danych

- Zaprojektowanie schematu bazy danych (PostgreSQL).
- Implementacja modulu RAW DATA INGESTION dla minimum 1 zrodla na domene:
  - inflacja/makro,
  - rynki finansowe,
  - energia,
  - geopolityka,
  - sentyment spoleczny.
- Implementacja podstawowego ETL:
  - walidacja rekordow,
  - czyszczenie i unifikacja jednostek,
  - zapis do warstw `raw_data` i `clean_data`.

## Faza 2 (tydzien 3-4): Indicator Engine Core

- Implementacja logiki 6 kluczowych wskaznikow:
  - Global Stress Index,
  - Decision Weather Index,
  - Inflation Pressure Index,
  - Systemic Risk Index,
  - Geopolitical Tension Index,
  - Energy Stress Index.
- Implementacja normalizacji skali 0-100.
- Implementacja statusow `green/yellow/red`.
- Zapis aktualnych wartosci i historii do tabeli `indicators` i `indicator_history`.

## Faza 3 (tydzien 5): API + prosty frontend

- Implementacja REST API:
  - `GET /indicators`,
  - `GET /indicators/{id}`,
  - `GET /gsi`,
  - `GET /decision-weather`.
- Implementacja podstawowego dashboardu (Next.js):
  - kafle wskaznikow,
  - panel GSI i DWI,
  - widok szczegolowy wskaznika.
- Wdrozenie na srodowisko testowe.

## Faza 4 (tydzien 6): Radio + eventy

- Integracja playera audio (start od replay).
- Dodanie WebSocket do highlightow wskaznikow.
- Podswietlanie kafli podczas eventow audycji.

## Faza 5 (tydzien 7-8): Social Layer MVP

- Dodanie komentarzy przypietych do wskaznikow.
- Prosta moderacja (dlugosc, spam, toksycznosc).
- Podstawowy scoring reputacji uzytkownikow.

## Faza 6 (ciagla): Rozszerzanie i stabilizacja

- Dodawanie kolejnych wskaznikow az do pelnych 20.
- Dopracowanie metodologii i wag.
- Rozbudowa cache i optymalizacja zapytan.
- Monitoring SLA/SLO i alerting operacyjny.

## Kryteria gotowosci MVP

- Min. 6 wskaznikow dziala stabilnie na danych produkcyjnych.
- API zwraca dane z opoznieniem <= 5 min od przeliczenia.
- Dashboard odswieza statusy i trendy.
- Radio highlighty dzialaja w czasie rzeczywistym.
- Moderacja komentarzy zatrzymuje spam i tresci niezgodne.
