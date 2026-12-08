import type {
  SessionAction,
  SessionPhase,
  SessionPlan,
  SessionState,
  SessionStep,
  StepStatus,
  TimerKind,
  TimerState,
} from '@/types';
import { isSameItem } from './plan';

/** A `timerElapsed` tick earlier than this before `endsAt` is treated as stale and ignored. */
export const STALE_TICK_TOLERANCE_MS = 250;

/** Shortest remaining time `adjustTimer` can leave on a countdown. */
export const MIN_REMAINING_MS = 1000;

/**
 * Actions the reducer accepts. Alias of {@link SessionAction}, kept so existing
 * imports keep working.
 */
export type SessionEngineAction = SessionAction;

/* ------------------------------------------------------------------ */
/* Item helpers: an "item" is one workout row or one guided step.      */
/* ------------------------------------------------------------------ */

/** Half-open index range `[start, end)` of the item containing a step. */
interface ItemRange {
  start: number;
  end: number;
}

/** Range of the item (row / guided step) that contains `index`. */
function itemRange(steps: SessionStep[], index: number): ItemRange {
  const cur = steps[index];
  if (!cur) return { start: index, end: index };
  let start = index;
  while (start > 0 && steps[start - 1] && isSameItem(steps[start - 1]!, cur)) start--;
  let end = index + 1;
  while (end < steps.length && isSameItem(steps[end]!, cur)) end++;
  return { start, end };
}

/** Start indices of every item, in plan order. */
function itemStarts(steps: SessionStep[]): number[] {
  const starts: number[] = [];
  steps.forEach((s, i) => {
    const prev = steps[i - 1];
    if (!prev || !isSameItem(prev, s)) starts.push(i);
  });
  return starts;
}

/** First pending step of an item, or -1. */
function firstPendingIn(status: StepStatus[], range: ItemRange): number {
  for (let i = range.start; i < range.end; i++) if (status[i] === 'pending') return i;
  return -1;
}

const PHASE_ORDER: readonly SessionPhase[] = ['warmup', 'workout', 'stretch'];

/**
 * Where to go after leaving the item that contains `fromIndex`.
 *
 * Order of preference:
 * 1. the next pending step of the same item (when `stayInItem`),
 * 2. later items of the same phase, then earlier ones (wrap-around: postponed rows come back),
 * 3. later phases, then earlier phases.
 *
 * @returns A step index, or -1 when nothing is pending.
 */
export function findNextPendingStep(
  plan: SessionPlan,
  status: StepStatus[],
  fromIndex: number,
  stayInItem = true,
): number {
  const { steps } = plan;
  const from = steps[fromIndex];
  if (!from) {
    const any = status.indexOf('pending');
    return any;
  }
  const range = itemRange(steps, fromIndex);
  if (stayInItem) {
    const same = firstPendingIn(status, range);
    if (same >= 0) return same;
  }
  const starts = itemStarts(steps);
  const inPhase = (phase: SessionPhase) => starts.filter((s) => steps[s]!.phase === phase);
  const pick = (candidates: number[]): number => {
    for (const s of candidates) {
      if (s === range.start) continue;
      const p = firstPendingIn(status, itemRange(steps, s));
      if (p >= 0) return p;
    }
    return -1;
  };

  const phaseStarts = inPhase(from.phase);
  const after = phaseStarts.filter((s) => s > range.start);
  const before = phaseStarts.filter((s) => s < range.start);
  const samePhase = pick([...after, ...before]);
  if (samePhase >= 0) return samePhase;

  const phaseIdx = PHASE_ORDER.indexOf(from.phase);
  const laterPhases = PHASE_ORDER.slice(phaseIdx + 1);
  const earlierPhases = PHASE_ORDER.slice(0, phaseIdx);
  for (const phase of [...laterPhases, ...earlierPhases]) {
    const p = pick(inPhase(phase));
    if (p >= 0) return p;
  }
  return -1;
}

/* ------------------------------------------------------------------ */
/* Transitions                                                        */
/* ------------------------------------------------------------------ */

/** Create a running countdown. */
function startTimer(kind: TimerKind, durationMs: number, now: number): TimerState {
  return { kind, durationMs, endsAt: now + durationMs, pausedRemainingMs: durationMs };
}

/** Work timer for a step, or `null` when the step is not timed. */
function workTimerFor(step: SessionStep | undefined, now: number): TimerState | null {
  if (!step || step.dose.kind !== 'time') return null;
  return startTimer('work', step.dose.maxSec * 1000, now);
}

/** Final state with every step completed. */
function doneState(state: SessionState, stepStatus = state.stepStatus): SessionState {
  return { ...state, stepStatus, stepIndex: state.plan.steps.length, status: 'done', timer: null };
}

/**
 * Put `stepIndex` in `ready` (or `done` when it is -1/out of range). When `now` is given
 * and the step auto-advances, its work timer is started immediately.
 */
function enterStep(
  state: SessionState,
  stepIndex: number,
  now?: number,
  stepStatus = state.stepStatus,
): SessionState {
  const step = state.plan.steps[stepIndex];
  if (!step || stepIndex < 0) return doneState(state, stepStatus);
  if (now !== undefined && step.autoAdvance) {
    const timer = workTimerFor(step, now);
    if (timer) return { ...state, stepStatus, stepIndex, status: 'working', timer };
  }
  return { ...state, stepStatus, stepIndex, status: 'ready', timer: null };
}

/**
 * Leave a rest and enter the step that follows it. Only guided holds (stretching) start
 * by themselves after a rest; a workout step (e.g. a postponed right side) waits in
 * `ready` so the user can get into position first.
 */
function endRest(state: SessionState, now: number): SessionState {
  const step = state.plan.steps[state.stepIndex];
  return enterStep(state, state.stepIndex, step && step.phase !== 'workout' ? now : undefined);
}

/** Copy of `status` with the given indices set to `value`. */
function withStatus(status: StepStatus[], indices: number[], value: StepStatus): StepStatus[] {
  const next = [...status];
  for (const i of indices) next[i] = value;
  return next;
}

/**
 * Complete the current step: mark it done, then rest (same phase only) or move on.
 * Without a rest, the next step's timer starts hands-free only when the user is already
 * in a timed hold of the same phase (left → right side, hold → hold).
 */
function complete(state: SessionState, now: number): SessionState {
  const { steps } = state.plan;
  const step = steps[state.stepIndex];
  if (!step) return doneState(state);
  const stepStatus = withStatus(state.stepStatus, [state.stepIndex], 'done');
  const target = findNextPendingStep(state.plan, stepStatus, state.stepIndex);
  const nextStep = steps[target];
  if (target < 0 || !nextStep) return doneState(state, stepStatus);

  const samePhase = nextStep.phase === step.phase;
  if (samePhase && step.restAfterSec !== null && step.restAfterSec > 0) {
    return {
      ...state,
      stepStatus,
      stepIndex: target,
      status: 'resting',
      timer: startTimer('rest', step.restAfterSec * 1000, now),
    };
  }
  const chain = step.dose.kind === 'time' && samePhase;
  return enterStep(state, target, chain ? now : undefined, stepStatus);
}

/** Clamp a step index into the plan. */
function clampIndex(plan: SessionPlan, index: number): number {
  return Math.max(0, Math.min(plan.steps.length - 1, Math.trunc(index)));
}

/**
 * Initial session state: every step pending.
 *
 * @param plan - Plan to run.
 * @param startStepIndex - Step to start at (clamped into the plan), e.g. from a deep link.
 * @returns A `ready` state (or `done` for an empty plan). Auto-advancing steps are
 *   not started automatically; the user starts the first timer.
 */
export function createSessionState(plan: SessionPlan, startStepIndex = 0): SessionState {
  const stepStatus: StepStatus[] = plan.steps.map(() => 'pending');
  if (plan.steps.length === 0) {
    return { plan, stepIndex: 0, status: 'done', timer: null, stepStatus };
  }
  return {
    plan,
    stepIndex: clampIndex(plan, startStepIndex),
    status: 'ready',
    timer: null,
    stepStatus,
  };
}

/**
 * Pure session-player reducer. All time-dependent actions carry `now`, so the
 * reducer never reads the clock. See {@link SessionAction} for the action semantics.
 *
 * @param state - Current state.
 * @param action - Action to apply.
 * @returns Next state (the same object when the action does not apply).
 */
export function sessionReducer(state: SessionState, action: SessionEngineAction): SessionState {
  const { plan, stepStatus } = state;
  const { steps } = plan;
  const timer = state.timer;

  switch (action.type) {
    case 'startWork': {
      if (state.status !== 'ready') return state;
      const t = workTimerFor(steps[state.stepIndex], action.now);
      return t ? { ...state, status: 'working', timer: t } : state;
    }

    case 'completeStep':
      if (state.status !== 'ready' && state.status !== 'working') return state;
      return complete(state, action.now);

    case 'timerElapsed': {
      if (!timer || timer.endsAt === null) return state;
      if (action.now < timer.endsAt - STALE_TICK_TOLERANCE_MS) return state;
      // Chain follow-up timers from the moment the countdown really ended, not from when
      // the elapsed tick was noticed (e.g. after the phone was locked).
      const endedAt = Math.min(action.now, timer.endsAt);
      if (timer.kind === 'work') return complete(state, endedAt);
      return endRest(state, endedAt);
    }

    case 'skipRest':
      if (state.status !== 'resting') return state;
      return endRest(state, action.now);

    case 'adjustTimer': {
      if (!timer) return state;
      const deltaMs = action.deltaSec * 1000;
      const remaining =
        timer.endsAt === null ? timer.pausedRemainingMs : Math.max(0, timer.endsAt - action.now);
      const newRemaining = Math.max(MIN_REMAINING_MS, remaining + deltaMs);
      const applied = newRemaining - remaining;
      const next: TimerState = {
        ...timer,
        durationMs: Math.max(MIN_REMAINING_MS, timer.durationMs + applied),
      };
      if (timer.endsAt === null) next.pausedRemainingMs = newRemaining;
      else next.endsAt = action.now + newRemaining;
      return { ...state, timer: next };
    }

    case 'pauseTimer': {
      if (!timer || timer.endsAt === null) return state;
      return {
        ...state,
        timer: {
          ...timer,
          endsAt: null,
          pausedRemainingMs: Math.max(0, timer.endsAt - action.now),
        },
      };
    }

    case 'resumeTimer': {
      if (!timer || timer.endsAt !== null) return state;
      return { ...state, timer: { ...timer, endsAt: action.now + timer.pausedRemainingMs } };
    }

    case 'nextItem': {
      if (state.status === 'done') return state;
      const range = itemRange(steps, state.stepIndex);
      // Resting before a fresh row ("Next up"): just end the rest and stay on it.
      if (state.status === 'resting') {
        const fresh = stepStatus.slice(range.start, range.end).every((s) => s !== 'done');
        if (fresh) return enterStep(state, state.stepIndex);
      }
      const target = findNextPendingStep(plan, stepStatus, state.stepIndex, false);
      if (target < 0) return state.status === 'ready' ? state : enterStep(state, state.stepIndex);
      return enterStep(state, target);
    }

    case 'previousItem': {
      if (steps.length === 0) return state;
      const current = Math.min(state.stepIndex, steps.length - 1);
      const { start } = itemRange(steps, current);
      for (let i = start - 1; i >= 0; i--) {
        const p = firstPendingIn(stepStatus, itemRange(steps, i));
        if (p >= 0) return enterStep(state, p);
      }
      return state;
    }

    case 'goToStep': {
      if (steps.length === 0) return state;
      const range = itemRange(steps, clampIndex(plan, action.stepIndex));
      const pending = firstPendingIn(stepStatus, range);
      if (pending >= 0) return enterStep(state, pending);
      // Re-open a skipped row; a fully done row can't be reopened.
      const skipped: number[] = [];
      for (let i = range.start; i < range.end; i++) if (stepStatus[i] === 'skipped') skipped.push(i);
      if (skipped.length === 0) return state;
      return enterStep(state, skipped[0]!, undefined, withStatus(stepStatus, skipped, 'pending'));
    }

    case 'skipItem': {
      if (state.status === 'done') return state;
      const range = itemRange(steps, state.stepIndex);
      const pending: number[] = [];
      for (let i = range.start; i < range.end; i++) if (stepStatus[i] === 'pending') pending.push(i);
      const next = withStatus(stepStatus, pending, 'skipped');
      return enterStep(state, findNextPendingStep(plan, next, state.stepIndex, false), undefined, next);
    }

    case 'skipPhase': {
      const cur = steps[state.stepIndex];
      if (!cur || state.status === 'done') return state;
      const inPhase: number[] = [];
      steps.forEach((s, i) => {
        if (s.phase === cur.phase && stepStatus[i] === 'pending') inPhase.push(i);
      });
      const next = withStatus(stepStatus, inPhase, 'skipped');
      return enterStep(state, findNextPendingStep(plan, next, state.stepIndex, false), undefined, next);
    }

    case 'reset':
      return createSessionState(plan, action.stepIndex);
  }
}

/* ------------------------------------------------------------------ */
/* Selectors                                                          */
/* ------------------------------------------------------------------ */

/**
 * Step the user is on (during rest: the step that comes next).
 *
 * @returns The step, or `null` when the session is done.
 */
export function getCurrentStep(state: SessionState): SessionStep | null {
  if (state.status === 'done') return null;
  return state.plan.steps[state.stepIndex] ?? null;
}

/**
 * Step that will follow the current one once it is completed ("Then: …" preview).
 *
 * @returns The step, or `null` when the current step is the last pending one.
 */
export function getNextStep(state: SessionState): SessionStep | null {
  if (state.status === 'done') return null;
  const assumed = withStatus(state.stepStatus, [state.stepIndex], 'done');
  const target = findNextPendingStep(state.plan, assumed, state.stepIndex);
  return target >= 0 ? (state.plan.steps[target] ?? null) : null;
}

/**
 * Remaining time of a countdown.
 *
 * @param timer - Countdown (or `null`).
 * @param now - Current epoch ms.
 * @returns Remaining ms, never negative; 0 without a timer.
 */
export function getRemainingMs(timer: TimerState | null, now: number): number {
  if (!timer) return 0;
  if (timer.endsAt === null) return Math.max(0, timer.pausedRemainingMs);
  return Math.max(0, timer.endsAt - now);
}

/** Progress of a session, in steps. */
export interface SessionProgress {
  /** Steps done or skipped. */
  completedSteps: number;
  /** Steps in the plan. */
  totalSteps: number;
}

/**
 * Session progress for a progress bar.
 *
 * @returns Completed (done + skipped) and total step counts.
 */
export function getSessionProgress(state: SessionState): SessionProgress {
  const totalSteps = state.plan.steps.length;
  const completedSteps = state.stepStatus.filter((s) => s !== 'pending').length;
  return { completedSteps, totalSteps };
}

/**
 * Overall status of a row / guided step.
 * - `done` — every step done.
 * - `skipped` — nothing pending and at least one step skipped.
 * - `partial` — some steps done, some pending (e.g. 2 of 4 sets).
 * - `pending` — nothing done yet.
 */
export type ItemStatus = 'done' | 'skipped' | 'partial' | 'pending';

/** One row / guided step of the session, for the exercise list. */
export interface SessionItemEntry {
  /** First step of the item (pass to `goToStep`). */
  firstStepIndex: number;
  /** The item's first step (exercise, phase, set count…). */
  step: SessionStep;
  /** Phase the item belongs to. */
  phase: SessionPhase;
  /** Overall status. */
  status: ItemStatus;
  /** Steps done in this item. */
  doneSteps: number;
  /** Steps in this item. */
  totalSteps: number;
  /** True when the current step belongs to this item. */
  isCurrent: boolean;
}

/**
 * Every row / guided step of the session with its progress, in plan order.
 *
 * @param state - Session state.
 * @returns One entry per item.
 */
export function getSessionItems(state: SessionState): SessionItemEntry[] {
  const { steps } = state.plan;
  const current = steps[state.stepIndex];
  return itemStarts(steps).map((start) => {
    const range = itemRange(steps, start);
    const slice = state.stepStatus.slice(range.start, range.end);
    const doneSteps = slice.filter((s) => s === 'done').length;
    const pending = slice.some((s) => s === 'pending');
    let status: ItemStatus;
    if (!pending) status = doneSteps === slice.length ? 'done' : 'skipped';
    else status = doneSteps > 0 ? 'partial' : 'pending';
    const step = steps[start]!;
    return {
      firstStepIndex: start,
      step,
      phase: step.phase,
      status,
      doneSteps,
      totalSteps: slice.length,
      isCurrent: state.status !== 'done' && current !== undefined && isSameItem(current, step),
    };
  });
}
