# Home Band Trainer

A mobile-first web app for home training with resistance bands. Pick a profile (Male / Female), pick Workout A or B, see the exercise table with animated demos, then run a guided session: warm-up → workout (sets + rest timer) → stretching.

- No login, no backend, no database: programs are typed data compiled into the bundle.
- The UI is in English. Exercise names, cues and notes can be switched to Ukrainian, either globally (EN/UK in the header) or per row (tap a name).
- Works offline once loaded (PWA) and can be added to the home screen.
- Keeps the screen awake during a session (Screen Wake Lock), and plays a beep and vibration when a timer ends.

## Tech

Vite · React 18 · TypeScript (strict) · Tailwind CSS v4 · react-router (HashRouter) · vite-plugin-pwa · Vitest + Testing Library · Playwright.

## Scripts

```bash
npm install
npm run dev          # http://localhost:5173/home-band-trainer/
npm run typecheck
npm run lint
npm test             # unit tests (Vitest)
npm run e2e          # Playwright (builds + serves the app itself)
npm run build        # production build to dist/
```

The dev-only figure gallery is at `#/dev/figures`.

## Project layout

```
src/
  types/        Domain contracts (profiles, exercises, programs, session). Start here.
  data/         Exercise library (EN/UK), programs (male.ts, female.ts), stretching, band colors
  figure/       SVG stick-figure rig + one animation per exercise
  session/      Pure session engine: plan builder, reducer, timer hook, audio, wake lock
  components/   Presentational components (TimerPanel, EquipmentList, ExerciseModal, …)
  screens/      ProfileSelect, WorkoutSelect, WorkoutOverview, SessionPlayer
  state/        Preferences (language, training phase) in localStorage
  lib/          Formatting helpers
  testing/      testIds.ts: every data-testid used by tests
e2e/            Playwright specs + page objects
```

## Updating a training plan

1. If the plan uses a new exercise, add its id to `EXERCISE_IDS` in `src/types/exercise.ts`. The compiler will then require an entry in `src/data/exercises/` and an animation in `src/figure/animations/`.
2. Edit `src/data/programs/male.ts` or `female.ts`. Every row is a typed `ExerciseItem` or `SupersetItem` with sets, the week 1–2 cap or override, the dose, equipment alternatives and notes.
3. Run `npm run typecheck && npm test`. The data integrity tests check ids, translations and ranges.

Band colors for levels 3–5 are placeholders in `src/data/bands.ts`. Update them to match the set's insert.

## Testing conventions

- Every element a test touches has a `data-testid` from `src/testing/testIds.ts`. Never hard-code test ids in components or specs.
- Elements also have proper roles and labels, so `getByRole` works too.
- Timers are timestamp-based (`Date.now()`), so Playwright's `page.clock` can fast-forward them.

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` runs lint, unit tests and the build on every push to `main`, then publishes `dist/` with `actions/deploy-pages`. It doesn't create a `gh-pages` branch or any bot commits.

One-time setup:

1. Create a GitHub repo named `home-band-trainer`. If you pick another name, change `BASE` in `vite.config.ts` and `baseURL` in `playwright.config.ts`.
2. Push to `main`.
3. In the repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.

The app will be at `https://<your-user>.github.io/home-band-trainer/`.
