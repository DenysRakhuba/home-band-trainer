import type { EquipmentAlternatives } from './equipment';
import type { ExerciseId } from './exercise';
import type { LocalizedText } from './i18n';
import type { ProfileId } from './profile';
import type { Dose, TrainingPhase, WorkoutId } from './program';

/**
 * Part of a training session.
 * - `warmup` — guided warm-up routine.
 * - `workout` — the main workout rows.
 * - `stretch` — guided cool-down / stretching routine.
 */
export type SessionPhase = 'warmup' | 'workout' | 'stretch';

/** Side of the body for timed per-side holds. */
export type BodySide = 'left' | 'right';

/**
 * One thing the user does before tapping "Done": one set of one exercise
 * (or one superset part in one round), or one guided warm-up/stretch step.
 * A session is a flat list of these, built by `buildSessionPlan`.
 */
export interface SessionStep {
  /**
   * Unique key within the plan: `workout:<itemId>:s<set>[:p<part>][:left|right]`
   * for workout steps, `<phase>:<index>[:<side>]` for guided steps.
   */
  key: string;
  /** Session phase this step belongs to. */
  phase: SessionPhase;
  /** Exercise to perform. */
  exerciseId: ExerciseId;
  /** Workout row id (`WorkoutItem.id`) for workout steps; `undefined` for guided steps. */
  itemId?: string;
  /** 0-based index of the row (workout) or step (guided routine) within its phase. */
  itemIndex: number;
  /** Number of rows/steps in this phase. */
  itemCount: number;
  /** 1-based set (or round) number. Always 1 for guided steps. */
  setNumber: number;
  /** Total sets (or rounds) of this row. Always 1 for guided steps. */
  setCount: number;
  /** For superset parts: 0-based part index within the round. */
  partIndex?: number;
  /** For superset parts: number of parts in the round. */
  partCount?: number;
  /** For timed per-side steps: which side this step is. */
  side?: BodySide;
  /** Amount for this step (for split sides, `perSide` is already resolved). */
  dose: Dose;
  /** Equipment for this step (early-phase overrides already applied). */
  equipment: EquipmentAlternatives;
  /** Notes for this step (early-phase notes already merged). */
  notes?: LocalizedText;
  /**
   * Rest timer (seconds) started when this step is completed.
   * `null` = go straight to the next step (warm-up items, superset parts before the last one).
   */
  restAfterSec: number | null;
  /**
   * True when the step is a timed hold that should start its own countdown and
   * advance automatically when it ends (guided stretching holds).
   */
  autoAdvance: boolean;
}

/** Options for building a session. */
export interface SessionOptions {
  /** Include the warm-up routine at the start. */
  includeWarmUp: boolean;
  /** Include the stretching routine at the end. */
  includeCoolDown: boolean;
  /** Weeks 1–2 or week 3+. */
  trainingPhase: TrainingPhase;
}

/** Everything the session player walks through, in order. */
export interface SessionPlan {
  /** Profile of the program. */
  profile: ProfileId;
  /** Workout being performed. */
  workoutId: WorkoutId;
  /** Options the plan was built with. */
  options: SessionOptions;
  /** Flat ordered list of steps. */
  steps: SessionStep[];
}

/**
 * What a running countdown is for.
 * - `work` — a timed set or hold (plank, stretch).
 * - `rest` — rest after a step.
 */
export type TimerKind = 'work' | 'rest';

/**
 * Countdown state. Timestamp-based so it survives backgrounding and can be
 * fast-forwarded by fake clocks in tests.
 */
export interface TimerState {
  /** What the countdown is for. */
  kind: TimerKind;
  /** Total planned length, ms (changes with +/- adjustments). */
  durationMs: number;
  /** Epoch ms when the countdown ends while running; `null` while paused. */
  endsAt: number | null;
  /** Remaining ms captured at pause time; meaningful only while paused. */
  pausedRemainingMs: number;
}

/**
 * Session status.
 * - `ready` — waiting for the user to do the current step (or start its timer).
 * - `working` — a work countdown is running for the current step.
 * - `resting` — a rest countdown is running after the previous step.
 * - `done` — all steps completed.
 */
export type SessionStatus = 'ready' | 'working' | 'resting' | 'done';

/**
 * Progress of one step.
 * - `pending` — not done yet.
 * - `done` — completed by the user (or its timer ran out).
 * - `skipped` — the user skipped the whole exercise/phase; never offered automatically again.
 */
export type StepStatus = 'pending' | 'done' | 'skipped';

/** Full session-player state, owned by `sessionReducer`. */
export interface SessionState {
  /** The plan being executed. */
  plan: SessionPlan;
  /**
   * Index of the current step in `plan.steps` (during rest: the step that comes next).
   * Equals `plan.steps.length` when `status === 'done'`.
   */
  stepIndex: number;
  /** Current status. */
  status: SessionStatus;
  /** Active countdown, if any. */
  timer: TimerState | null;
  /**
   * Progress of every step, parallel to `plan.steps`. Exercises can be done in any
   * order; the session is `done` once no step is `pending`.
   */
  stepStatus: StepStatus[];
}

/**
 * Actions accepted by `sessionReducer`. Every time-dependent action carries `now`
 * (epoch ms) so the reducer stays pure.
 */
export type SessionAction =
  /** Start the work countdown of the current timed step. */
  | { type: 'startWork'; now: number }
  /** Mark the current step done: starts rest (if any) or moves to the next step. */
  | { type: 'completeStep'; now: number }
  /** The countdown reached zero (dispatched by the timer hook). */
  | { type: 'timerElapsed'; now: number }
  /** End the rest early and move on. */
  | { type: 'skipRest'; now: number }
  /** Add (positive) or remove (negative) seconds from the running/paused countdown. */
  | { type: 'adjustTimer'; deltaSec: number; now: number }
  /** Pause the countdown. */
  | { type: 'pauseTimer'; now: number }
  /** Resume a paused countdown. */
  | { type: 'resumeTimer'; now: number }
  /**
   * Postpone: move to the next row / guided step that still has pending steps
   * (the current one stays pending and is offered again later).
   */
  | { type: 'nextItem' }
  /** Move to the previous row / guided step that still has pending steps. */
  | { type: 'previousItem' }
  /**
   * Open the row containing `stepIndex` (exercise list). Lands on its first pending step;
   * a fully skipped row is re-opened; a fully done row is ignored.
   */
  | { type: 'goToStep'; stepIndex: number }
  /** Mark the current row's remaining steps `skipped` and move on (no rest). */
  | { type: 'skipItem' }
  /** Mark the rest of the current phase `skipped` (e.g. skip warm-up) and move on. */
  | { type: 'skipPhase' }
  /** Start over: every step pending again, at `stepIndex`. */
  | { type: 'reset'; stepIndex: number };
