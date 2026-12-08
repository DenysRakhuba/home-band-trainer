/**
 * Single source of truth for `data-testid` values used by Playwright and unit tests.
 * Components must use these builders instead of string literals so tests and UI never drift.
 *
 * Convention: kebab-case, `<area>-<element>[-<qualifier>]`.
 */
export const testIds = {
  app: {
    header: 'app-header',
    backButton: 'app-back',
    langToggle: 'app-lang-toggle',
    /** Option of the global language toggle, e.g. `app-lang-uk`. */
    langOption: (locale: string) => `app-lang-${locale}`,
    title: 'app-title',
  },
  profile: {
    /** Profile picker button, e.g. `profile-option-male`. */
    option: (profile: string) => `profile-option-${profile}`,
  },
  workoutSelect: {
    /** Workout picker button, e.g. `workout-option-A`. */
    option: (workoutId: string) => `workout-option-${workoutId}`,
    phaseToggle: 'workout-phase-toggle',
    /** Training phase option, e.g. `workout-phase-early`. */
    phaseOption: (phase: string) => `workout-phase-${phase}`,
    /** Program setting line ("Balcony, band anchored…"). */
    setting: 'workout-setting',
    rulesToggle: 'workout-rules-toggle',
    rules: 'workout-rules',
  },
  overview: {
    table: 'overview-table',
    /** Row of the workout table, keyed by `WorkoutItem.id`. */
    row: (itemId: string) => `exercise-row-${itemId}`,
    /** Preview (thumbnail) button in a row. */
    preview: (itemId: string) => `exercise-preview-${itemId}`,
    /** Name button that toggles EN/UK for one row (superset parts append `-<partIndex>`). */
    name: (itemId: string) => `exercise-name-${itemId}`,
    sets: (itemId: string) => `exercise-sets-${itemId}`,
    dose: (itemId: string) => `exercise-dose-${itemId}`,
    equipment: (itemId: string) => `exercise-equipment-${itemId}`,
    /** Button that starts the session at this row. */
    startHere: (itemId: string) => `exercise-start-${itemId}`,
    startWorkout: 'overview-start-workout',
    warmUpToggle: 'overview-include-warmup',
    coolDownToggle: 'overview-include-cooldown',
    phaseToggle: 'overview-phase-toggle',
    /** Training phase option on the overview, e.g. `overview-phase-early`. */
    phaseOption: (phase: string) => `overview-phase-${phase}`,
    /** Row notes line. */
    notes: (itemId: string) => `exercise-notes-${itemId}`,
    /** Collapsible routine section, `overview-routine-warmup` / `overview-routine-stretch`. */
    routine: (phase: string) => `overview-routine-${phase}`,
    /** Expand/collapse button of a routine section. */
    routineToggle: (phase: string) => `overview-routine-toggle-${phase}`,
    /** Step of a routine, e.g. `routine-step-warmup-0`. */
    routineStep: (phase: string, index: number) => `routine-step-${phase}-${index}`,
    /** Preview button of a routine step. */
    routinePreview: (phase: string, index: number) => `routine-preview-${phase}-${index}`,
  },
  equipment: {
    /** Band chip, e.g. `band-chip-3`. */
    bandChip: (level: number) => `band-chip-${level}`,
    /** Non-band equipment chip, e.g. `equipment-chip-bar`. */
    chip: (kind: string) => `equipment-chip-${kind}`,
    /** Large "which band do I grab?" card (`BandCallout`). */
    bandCallout: 'band-callout',
    /** Dedicated band block of an overview row/part, e.g. `exercise-band-male-A-1`. */
    overviewBand: (key: string) => `exercise-band-${key}`,
  },
  exerciseModal: {
    dialog: 'exercise-modal',
    title: 'exercise-modal-title',
    figure: 'exercise-modal-figure',
    cues: 'exercise-modal-cues',
    equipment: 'exercise-modal-equipment',
    notes: 'exercise-modal-notes',
    close: 'exercise-modal-close',
  },
  figure: {
    /** Animated SVG figure root, e.g. `figure-face-pull`. */
    root: (exerciseId: string) => `figure-${exerciseId}`,
    gallery: 'figure-gallery',
  },
  session: {
    root: 'session-player',
    phase: 'session-phase',
    exerciseName: 'session-exercise-name',
    figure: 'session-figure',
    setCounter: 'session-set-counter',
    dose: 'session-dose',
    side: 'session-side',
    equipment: 'session-equipment',
    nextUp: 'session-next-up',
    completeStep: 'session-complete-step',
    startWork: 'session-start-work',
    nextItem: 'session-next-item',
    previousItem: 'session-previous-item',
    skipPhase: 'session-skip-phase',
    listToggle: 'session-list-toggle',
    list: 'session-list',
    /** Entry in the session exercise list, by step index. */
    listItem: (stepIndex: number) => `session-list-item-${stepIndex}`,
    exit: 'session-exit',
    done: 'session-done',
    /** "Skip exercise" button: skips the whole current row for good. */
    skipItem: 'session-skip-item',
    /** Hint shown when returning to an exercise that was left for later. */
    returnHint: 'session-return-hint',
    /** Banner shown when a saved session was restored. */
    restoredBanner: 'session-restored',
    /** "Start over" button in the restored banner. */
    startOver: 'session-start-over',
  },
  confirm: {
    dialog: 'confirm-dialog',
    title: 'confirm-title',
    confirm: 'confirm-accept',
    cancel: 'confirm-cancel',
  },
  timer: {
    root: 'timer',
    kind: 'timer-kind',
    remaining: 'timer-remaining',
    minus: 'timer-minus',
    plus: 'timer-plus',
    pause: 'timer-pause',
    resume: 'timer-resume',
    skip: 'timer-skip',
  },
} as const;
