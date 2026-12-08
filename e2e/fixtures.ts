import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { testIds } from '../src/testing/testIds';

/** Profile ids understood by the app (mirrors `ProfileId`). */
export type Profile = 'male' | 'female';

/** Workout ids understood by the app (mirrors `WorkoutId`). */
export type Workout = 'A' | 'B';

/** Training phase ids (mirrors `TrainingPhase`). */
export type Phase = 'early' | 'regular';

/** Session phase ids (mirrors `SessionPhase`). */
export type SessionPhaseId = 'warmup' | 'workout' | 'stretch';

/** Query of the session route (mirrors `SessionQuery` in `src/routes.ts`). */
export interface SessionQuery {
  start?: string;
  warmup?: boolean;
  cooldown?: boolean;
}

/** localStorage key of the persisted preferences (`PREFERENCES_STORAGE_KEY`). */
export const PREFS_KEY = 'hbt:prefs:v1';

/** localStorage key of the saved in-progress session (`SESSION_STORAGE_KEY`). */
export const SESSION_KEY = 'hbt:session:v2';

/** Status of a row in the session exercise list (`data-status`). */
export type ListItemStatus = 'done' | 'skipped' | 'partial' | 'pending';

/**
 * Hash-router URL relative to the Playwright `baseURL`, e.g. `./#/male/A`.
 * Mirrors `paths.*` in `src/routes.ts` (not imported: it pulls `@/` aliased modules).
 */
export const url = {
  home: (): string => './#/',
  workouts: (profile: Profile): string => `./#/${profile}`,
  overview: (profile: Profile, workout: Workout): string => `./#/${profile}/${workout}`,
  session: (profile: Profile, workout: Workout, query: SessionQuery = {}): string => {
    const params = new URLSearchParams();
    if (query.start) params.set('start', query.start);
    if (query.warmup !== undefined) params.set('warmup', query.warmup ? '1' : '0');
    if (query.cooldown !== undefined) params.set('cooldown', query.cooldown ? '1' : '0');
    const qs = params.toString();
    return `./#/${profile}/${workout}/session${qs ? `?${qs}` : ''}`;
  },
};

/** Shared header present on every screen. */
class AppChrome {
  /** Sticky header. */
  readonly header: Locator;
  /** Screen title (`h1`). */
  readonly title: Locator;
  /** Back button (absent on home). */
  readonly back: Locator;

  constructor(readonly page: Page) {
    this.header = page.getByTestId(testIds.app.header);
    this.title = page.getByTestId(testIds.app.title);
    this.back = page.getByTestId(testIds.app.backButton);
  }

  /** Option of the global EN/UK toggle. */
  langOption(locale: 'en' | 'uk'): Locator {
    return this.page.getByTestId(testIds.app.langOption(locale));
  }

  /** Switch the global content language. */
  async setLocale(locale: 'en' | 'uk'): Promise<void> {
    await this.langOption(locale).click();
    await expect(this.langOption(locale)).toHaveAttribute('aria-pressed', 'true');
  }

  /** Tap the header back button. */
  async goBack(): Promise<void> {
    await this.back.click();
  }
}

/** Home screen (`/`): profile picker. */
export class ProfilePage extends AppChrome {
  /** Open the home screen. */
  async goto(): Promise<void> {
    await this.page.goto(url.home());
    await expect(this.option('male')).toBeVisible();
  }

  /** Profile card link. */
  option(profile: Profile): Locator {
    return this.page.getByTestId(testIds.profile.option(profile));
  }

  /** Pick a profile (navigates to the workout picker). */
  async choose(profile: Profile): Promise<void> {
    await this.option(profile).click();
  }
}

/** Workout picker (`/:profile`). */
export class WorkoutSelectPage extends AppChrome {
  /** Open the picker of a profile directly. */
  async goto(profile: Profile): Promise<void> {
    await this.page.goto(url.workouts(profile));
    await expect(this.option('A')).toBeVisible();
  }

  /** Workout card link. */
  option(workout: Workout): Locator {
    return this.page.getByTestId(testIds.workoutSelect.option(workout));
  }

  /** Pick a workout (navigates to the overview). */
  async choose(workout: Workout): Promise<void> {
    await this.option(workout).click();
  }

  /** "Rules & safety" expander button. */
  get rulesToggle(): Locator {
    return this.page.getByTestId(testIds.workoutSelect.rulesToggle);
  }
}

/** Workout table (`/:profile/:workoutId`). */
export class OverviewPage extends AppChrome {
  /** Table (a `<table>` on desktop, `role="table"` cards on phones). */
  readonly table: Locator;
  /** Every exercise row of the table. */
  readonly rows: Locator;
  /** Sticky "Start workout" button. */
  readonly startWorkout: Locator;
  /** Warm-up include toggle. */
  readonly warmUpToggle: Locator;
  /** Stretching include toggle. */
  readonly coolDownToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByTestId(testIds.overview.table);
    // Every row id is `exercise-row-<itemId>`; the prefix is derived from the builder.
    this.rows = page.locator(`[data-testid^="${testIds.overview.row('')}"]`);
    this.startWorkout = page.getByTestId(testIds.overview.startWorkout);
    this.warmUpToggle = page.getByTestId(testIds.overview.warmUpToggle);
    this.coolDownToggle = page.getByTestId(testIds.overview.coolDownToggle);
  }

  /** Open the overview directly. */
  async goto(profile: Profile, workout: Workout): Promise<void> {
    await this.page.goto(url.overview(profile, workout));
    await expect(this.table).toBeVisible();
  }

  /** Row of a workout item, e.g. `male-A-1`. */
  row(itemId: string): Locator {
    return this.page.getByTestId(testIds.overview.row(itemId));
  }

  /** Name button (per-row language flip). Superset parts use `<itemId>-<partIndex>`. */
  name(key: string): Locator {
    return this.page.getByTestId(testIds.overview.name(key));
  }

  /** Sets / rounds cell. */
  sets(itemId: string): Locator {
    return this.page.getByTestId(testIds.overview.sets(itemId));
  }

  /** Preview (thumbnail) button. Superset parts use `<itemId>-<partIndex>`. */
  preview(key: string): Locator {
    return this.page.getByTestId(testIds.overview.preview(key));
  }

  /** Dedicated band block of a row line (only for lines that use a band). */
  band(key: string): Locator {
    return this.page.getByTestId(testIds.equipment.overviewBand(key));
  }

  /** Equipment group of a row line. */
  equipment(key: string): Locator {
    return this.page.getByTestId(testIds.overview.equipment(key));
  }

  /** "Start here" button of a row. */
  startHere(itemId: string): Locator {
    return this.page.getByTestId(testIds.overview.startHere(itemId));
  }

  /** Training phase option ("Weeks 1–2" / "Week 3+"). */
  phaseOption(phase: Phase): Locator {
    return this.page.getByTestId(testIds.overview.phaseOption(phase));
  }

  /** Select a training phase and wait until it is pressed. */
  async setPhase(phase: Phase): Promise<void> {
    await this.phaseOption(phase).click();
    await expect(this.phaseOption(phase)).toHaveAttribute('aria-pressed', 'true');
  }

  /** Exercise details modal (by role, scoped by test id). */
  get modal(): Locator {
    return this.page.getByRole('dialog').and(this.page.getByTestId(testIds.exerciseModal.dialog));
  }

  /** Figure inside the modal. */
  get modalFigure(): Locator {
    return this.modal.getByTestId(testIds.exerciseModal.figure);
  }

  /** Numbered technique cues inside the modal. */
  get modalCues(): Locator {
    return this.modal.getByTestId(testIds.exerciseModal.cues);
  }
}

/** Session player (`/:profile/:workoutId/session`), including its timer panel. */
export class SessionPage extends AppChrome {
  /** Player root (absent on the done screen); carries `data-status`. */
  readonly root: Locator;
  /** Phase badge; carries `data-phase`. */
  readonly phase: Locator;
  /** Current (or, during rest, next) exercise name. */
  readonly exerciseName: Locator;
  /** "Set 1 / 4", "Round 1 / 3 · Exercise 1 / 2" or "Step 2 / 8". */
  readonly setCounter: Locator;
  /** "Left side" / "Right side" badge for per-side holds. */
  readonly side: Locator;
  /** "Done · …" button. */
  readonly completeStep: Locator;
  /** "Skip this exercise" / "Skip this step" (ready state): skips the whole row for good. */
  readonly skipItem: Locator;
  /** "Left for later · back to it now" hint on a postponed row. */
  readonly returnHint: Locator;
  /** "Resumed where you left off" banner after a reload. */
  readonly restoredBanner: Locator;
  /** Equipment area of the current step card (holds the band callout for band exercises). */
  readonly equipment: Locator;
  /** Rest-time "Next up" card. */
  readonly nextUp: Locator;
  /** "Start m:ss timer" button for timed steps. */
  readonly startWork: Locator;
  /** Bottom nav: next row. */
  readonly nextItem: Locator;
  /** Bottom nav: previous row. */
  readonly previousItem: Locator;
  /** Bottom nav: skip the current guided phase. */
  readonly skipPhase: Locator;
  /** Exercise list drawer toggle. */
  readonly listToggle: Locator;
  /** Exercise list drawer. */
  readonly list: Locator;
  /** Done screen. */
  readonly done: Locator;
  /** Timer panel; carries `data-kind` (`work` | `rest`). */
  readonly timer: Locator;
  /** Timer label ("Rest", "Work · paused", …). */
  readonly timerKind: Locator;
  /** Remaining `m:ss`. */
  readonly timerRemaining: Locator;
  /** +15 s. */
  readonly timerPlus: Locator;
  /** −15 s. */
  readonly timerMinus: Locator;
  /** End the countdown now. */
  readonly timerSkip: Locator;

  constructor(page: Page) {
    super(page);
    const s = testIds.session;
    const t = testIds.timer;
    this.root = page.getByTestId(s.root);
    this.phase = page.getByTestId(s.phase);
    this.exerciseName = page.getByTestId(s.exerciseName);
    this.setCounter = page.getByTestId(s.setCounter);
    this.side = page.getByTestId(s.side);
    this.completeStep = page.getByTestId(s.completeStep);
    this.startWork = page.getByTestId(s.startWork);
    this.skipItem = page.getByTestId(s.skipItem);
    this.returnHint = page.getByTestId(s.returnHint);
    this.restoredBanner = page.getByTestId(s.restoredBanner);
    this.equipment = page.getByTestId(s.equipment);
    this.nextUp = page.getByTestId(s.nextUp);
    this.nextItem = page.getByTestId(s.nextItem);
    this.previousItem = page.getByTestId(s.previousItem);
    this.skipPhase = page.getByTestId(s.skipPhase);
    this.listToggle = page.getByTestId(s.listToggle);
    this.list = page.getByTestId(s.list);
    this.done = page.getByTestId(s.done);
    this.timer = page.getByTestId(t.root);
    this.timerKind = page.getByTestId(t.kind);
    this.timerRemaining = page.getByTestId(t.remaining);
    this.timerPlus = page.getByTestId(t.plus);
    this.timerMinus = page.getByTestId(t.minus);
    this.timerSkip = page.getByTestId(t.skip);
  }

  /** Open the session route directly and wait for the player or done screen. */
  async goto(profile: Profile, workout: Workout, query: SessionQuery = {}): Promise<void> {
    await this.page.goto(url.session(profile, workout, query));
    await expect(this.root.or(this.done)).toBeVisible();
  }

  /** Entry of the exercise list drawer, by plan step index. */
  listItem(stepIndex: number): Locator {
    return this.page.getByTestId(testIds.session.listItem(stepIndex));
  }

  /** Large "which band" card inside `scope` (default: the whole page). */
  bandCallout(scope: Locator | Page = this.page): Locator {
    return scope.getByTestId(testIds.equipment.bandCallout);
  }

  /** Open the exercise list drawer (no-op when already open). */
  async openList(): Promise<void> {
    if ((await this.listToggle.getAttribute('aria-expanded')) !== 'true') await this.listToggle.click();
    await expect(this.list).toBeVisible();
  }

  /** Assert the `data-status` of a list entry (drawer must be open). */
  async expectListStatus(stepIndex: number, status: ListItemStatus): Promise<void> {
    await expect(this.listItem(stepIndex)).toHaveAttribute('data-status', status);
  }

  /**
   * Tap "Done" on a ready step that is followed by a rest, then skip that rest.
   * Fails if no rest timer appears.
   */
  async completeAndSkipRest(): Promise<void> {
    await this.completeStep.click();
    await this.expectTimer('rest');
    await this.timerSkip.click();
    await this.expectStatus('ready');
  }

  /** Tap "Skip this exercise" `times` times, waiting for the next row each time. */
  async skipItems(times: number): Promise<void> {
    for (let i = 0; i < times; i++) {
      const before = await this.exerciseName.textContent();
      await this.skipItem.click();
      if (i < times - 1) await expect(this.exerciseName).not.toHaveText(before ?? '');
    }
  }

  /** Assert the phase badge. */
  async expectPhase(phase: SessionPhaseId): Promise<void> {
    await expect(this.phase).toHaveAttribute('data-phase', phase);
  }

  /** Assert the player status (`ready` | `working` | `resting`). */
  async expectStatus(status: 'ready' | 'working' | 'resting'): Promise<void> {
    await expect(this.root).toHaveAttribute('data-status', status);
  }

  /** Assert a countdown of the given kind is shown. */
  async expectTimer(kind: 'work' | 'rest'): Promise<void> {
    await expect(this.timer).toBeVisible();
    await expect(this.timer).toHaveAttribute('data-kind', kind);
  }
}

/** Fixtures provided to every spec. */
interface Fixtures {
  profilePage: ProfilePage;
  workoutSelectPage: WorkoutSelectPage;
  overviewPage: OverviewPage;
  sessionPage: SessionPage;
  /**
   * Auto fixture: clears the preferences and saved-session keys on the first document load of the test's tab
   * only (a `sessionStorage` flag survives reloads), so reload-persistence can be tested.
   * Each test also gets a fresh browser context, so tests are independent anyway.
   */
  cleanStorage: void;
}

/** `test` extended with the page objects. */
export const test = base.extend<Fixtures>({
  cleanStorage: [
    async ({ page }, provide) => {
      await page.addInitScript((keys: string[]) => {
        // tsconfig.node.json has no DOM lib: describe the bits of Web Storage we use.
        interface MiniStorage {
          getItem(k: string): string | null;
          setItem(k: string, v: string): void;
          removeItem(k: string): void;
        }
        const g = globalThis as unknown as { localStorage: MiniStorage; sessionStorage: MiniStorage };
        const flag = 'hbt:e2e:cleared';
        try {
          if (!g.sessionStorage.getItem(flag)) {
            for (const k of keys) g.localStorage.removeItem(k);
            g.sessionStorage.setItem(flag, '1');
          }
        } catch {
          // Storage unavailable — the fresh context is already clean.
        }
      }, [PREFS_KEY, SESSION_KEY]);
      await provide();
    },
    { auto: true },
  ],
  profilePage: async ({ page }, provide) => {
    await provide(new ProfilePage(page));
  },
  workoutSelectPage: async ({ page }, provide) => {
    await provide(new WorkoutSelectPage(page));
  },
  overviewPage: async ({ page }, provide) => {
    await provide(new OverviewPage(page));
  },
  sessionPage: async ({ page }, provide) => {
    await provide(new SessionPage(page));
  },
});

export { expect };
