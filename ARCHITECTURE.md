# Architecture

Personal running app for iPhone, built with Expo (SDK 58) and Expo Router. One folder per feature; screens stay thin and the maths lives in small, tested functions.

## Where things live

```
src/
  app/                      Routes only. Each file maps a URL to a feature screen, nothing else.
    _layout.tsx             Stack navigator and header styling
    index.tsx               /           -> runs/RunsHomeScreen
    record.tsx              /record     -> recording/RecordScreen
    runs/[id].tsx           /runs/:id   -> runs/RunDetailScreen
  features/
    recording/              Recording a run live
      logic/session.ts      Pure state machine: start, pause, resume, GPS filtering, live pace
      logic/buildRun.ts     Finished session -> Run
      hooks/useRunRecorder  GPS subscription + clock; the only place that talks to expo-location
      components/, screens/
      index.ts              Public surface
    runs/                   Saved runs: list, detail, splits, weekly totals
      types.ts              Run, RunSummary, Split, TrackPoint
      logic/                splits, weekSummary (pure, tested)
      data/runRepository    The only place that reads or writes stored runs
      hooks/, components/, screens/
      index.ts              Public surface
  shared/
    theme/theme.ts          Colours, spacing, type. The only place colours are defined.
    ui/                     Card, Stat, Button, Row, Screen: every screen is built from these
    format/                 Durations, pace, distance, dates
    geo/                    Distance and pace maths
```

## Rules

- A feature imports another feature only through its `index.ts`, never a deep path.
- `src/app/` files contain no logic. Find the screen in `features/<name>/screens/`.
- Calculations go in `logic/` as pure functions with a `*.test.ts` next to them.
- Storage goes through `data/`. Screens never touch AsyncStorage directly.
- No colours, font sizes or spacing values outside `shared/theme`.
- Keep files under about 300 lines; split by responsibility when one grows.

## Data

Runs are stored on the phone in AsyncStorage: one entry per run (with its GPS track) plus a small index of summaries for the list. See the `shortcut:` note in `runRepository.ts` for when to move to SQLite.

## Checks

```
npm test            unit tests (jest-expo)
npx tsc --noEmit    type check
npx expo start      dev server (Expo Go on iPhone, or press w for web)
```

On web, GPS comes from the browser, so a run can be simulated by mocking `navigator.geolocation`.

## Known limits (step 1)

- GPS only records while the app is open with the screen on (the screen is kept awake). Locked-screen recording needs a development build.
- No map, auto-pause or heart rate yet.
