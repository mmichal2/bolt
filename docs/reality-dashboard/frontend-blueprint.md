# Reality Dashboard - Frontend Blueprint (Next.js / React)

## Cele UI

- Pokazywac stan 20 wskaznikow w formie czytelnych kafli.
- Eksponowac GSI i Decision Weather jako glowny sygnal.
- Laczyc audio radio (live/replay) z highlightami wskaznikow.
- Umozliwiac komentarze przypiete do konkretnego wskaznika.

## Struktura katalogow

```text
frontend/
  app/
    page.tsx                        # glowny dashboard
    indicator/[id]/page.tsx         # widok szczegolowy wskaznika
    methodology/page.tsx            # opis metodologii
  components/
    layout/
      MainLayout.tsx
      TopNav.tsx
    indicators/
      IndicatorTile.tsx
      IndicatorGrid.tsx
      IndicatorDetail.tsx
      IndicatorStatusBadge.tsx
      IndicatorTrendChart.tsx
    meta/
      GsiSummary.tsx
      DecisionWeatherCard.tsx
    radio/
      RadioPlayer.tsx
      RadioHighlightOverlay.tsx
    comments/
      CommentList.tsx
      CommentItem.tsx
      CommentForm.tsx
  lib/
    api.ts
    websocket.ts
    format.ts
  hooks/
    useIndicators.ts
    useIndicatorDetails.ts
    useRadioEvents.ts
  styles/
    globals.css
    theme.css
```

## Widok glowny

Sekcje:

1. **Top summary**:
   - GSI (wartosc, status, trend),
   - DWI (wartosc, status, kara za zmiennosc).
2. **Grid wskaznikow**:
   - nazwa,
   - biezaca wartosc,
   - status (green/yellow/red),
   - trend 7d.
3. **Radio player**:
   - play/pause,
   - live/replay,
   - overlay highlightow wskaznikow.

## Widok wskaznika

- Wykres historii (7d/30d/90d).
- Interpretacja i ograniczenia metodologii.
- Sekcja komentarzy przypieta do `indicator_id`.
- Informacja o ostatniej aktualizacji danych.

## Integracja z API

- REST przez `lib/api.ts`.
- WebSocket przez `lib/websocket.ts`:
  - `indicator_update` -> aktualizacja kafla.
  - `radio_highlight` -> podswietlenie odpowiedniego kafla.
  - `alert_created` -> toast + panel alertow.

## Zasady UX

- Status kolorystyczny:
  - green: stabilnie,
  - yellow: ostrzezenie,
  - red: podwyzszone ryzyko.
- Responsywnosc mobile/desktop.
- Lazy loading i skeletony dla danych asynchronicznych.
- Dostepnosc (A11y): kontrast, focus states, aria labels.
