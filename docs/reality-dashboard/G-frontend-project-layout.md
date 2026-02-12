# Frontend Blueprint (Next.js / React)

```text
frontend/
  app/
    layout.tsx
    page.tsx                      # dashboard
    indicator/[id]/page.tsx       # indicator detail
    methodology/page.tsx
  components/
    layout/
      MainLayout.tsx
      Header.tsx
      Footer.tsx
    indicators/
      IndicatorTile.tsx
      IndicatorGrid.tsx
      IndicatorDetail.tsx
      IndicatorStatusBadge.tsx
      IndicatorTrendChart.tsx
    gsi/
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
    useComments.ts
    useRadioHighlights.ts
  types/
    indicator.ts
    gsi.ts
    decision_weather.ts
    comment.ts
    websocket.ts
  styles/
    globals.css
    theme.css
```

## Dashboard page requirements

- Top summary:
  - Global Stress Index card,
  - Decision Weather card.
- Main body:
  - indicator tile grid grouped by domain,
  - status color coding (green/yellow/red),
  - trend and volatility badge.
- Context section:
  - radio player,
  - currently highlighted indicators.

## Indicator detail page requirements

- current value + status + trend,
- historical chart (`7d`, `30d`, `90d`),
- methodology and limitations panels,
- comments list + comment submission form.

## Real-time behavior

- WebSocket connection to `/ws/stream`.
- Handle events:
  - `indicator_update`,
  - `radio_highlight`.
- Update tile state without full page reload.

## UX constraints

- no infinite social feed,
- comments only in indicator context,
- no likes/follows,
- emphasize signal interpretation over social activity.
