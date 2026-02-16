# Aplikacja Wellbeing

Spokojna aplikacja oddechowa zaprojektowana wokol obecnosci, ciszy i minimalizmu.

## Intencja produktu

Aplikacja pomaga wracac do chwili obecnej bez presji:

- swiadomy oddech
- spokojna animacja
- neutralny jezyk
- brak ocen, streakow i gamifikacji

## Co zawiera MVP

- ekran powitania bez tekstu (dotyk przechodzi dalej)
- ekran glowny z cyfrowym zegarem oddechu
- sesja oddechowa skupiona tylko na oddechu, animacji i dzwieku
- ekran domkniecia sesji (bez podsumowan produktywnosci)
- ustawienia z domyslnym rytmem, wygladem i dostepnoscia

## Oddech

- fazy: wdech, opcjonalna pauza, wydech, opcjonalna pauza
- domyslny rytm: **4-6**
- domyslny czas sesji: **3 min**
- mozliwosc tworzenia i zapisywania wlasnych presetow

## Dzwieki natury

- Cisza (domyslna)
- Deszcz
- Fale
- Las
- Wiatr
- Ogien

Kazdy dzwiek ma plynny fade-in / fade-out i osobna regulacje glosnosci.

## Offline

Projekt zawiera prosty service worker i manifest PWA, dzieki czemu aplikacja moze dzialac offline po wczytaniu.

## Uruchomienie

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run lint
```
