import type { SessionPlan, SessionState, SessionStatus, StepStatus, TimerState } from '@/types';

/** localStorage key of the saved in-progress session (one slot). */
export const SESSION_STORAGE_KEY = 'hbt:session:v2';

/** Saved sessions older than this are ignored (a workout never takes 6 hours). */
export const SESSION_MAX_AGE_MS = 6 * 60 * 60 * 1000;

/**
 * Snapshot of a running session as stored in localStorage. Only the progress is
 * saved; the plan itself is rebuilt from the program and checked via `planSignature`.
 */
export interface SavedSession {
  /** Identifies the session route + options the snapshot belongs to (see `useSession`). */
  key: string;
  /** Fingerprint of the plan's steps, so a snapshot never applies to a changed plan. */
  planSignature: string;
  /** Epoch ms when the snapshot was written. */
  savedAt: number;
  /** Saved `SessionState.stepIndex`. */
  stepIndex: number;
  /** Saved `SessionState.status`. */
  status: SessionStatus;
  /** Saved countdown (timestamps are absolute, so they stay valid across reloads). */
  timer: TimerState | null;
  /** Saved per-step progress (done / skipped / pending). */
  stepStatus: StepStatus[];
}

/** Fingerprint of a plan: number of steps plus every step key. */
export function planSignature(plan: SessionPlan): string {
  return `${plan.steps.length}:${plan.steps.map((s) => s.key).join('|')}`;
}

const STATUSES: readonly SessionStatus[] = ['ready', 'working', 'resting', 'done'];
const STEP_STATUSES: readonly StepStatus[] = ['pending', 'done', 'skipped'];

/** Runtime check of a parsed timer object. */
function isTimer(value: unknown): value is TimerState {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    (t.kind === 'work' || t.kind === 'rest') &&
    typeof t.durationMs === 'number' &&
    (t.endsAt === null || typeof t.endsAt === 'number') &&
    typeof t.pausedRemainingMs === 'number'
  );
}

/** Runtime check of a parsed snapshot. */
function isSavedSession(value: unknown): value is SavedSession {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.key === 'string' &&
    typeof s.planSignature === 'string' &&
    typeof s.savedAt === 'number' &&
    typeof s.stepIndex === 'number' &&
    STATUSES.includes(s.status as SessionStatus) &&
    (s.timer === null || isTimer(s.timer)) &&
    Array.isArray(s.stepStatus) &&
    s.stepStatus.every((v) => STEP_STATUSES.includes(v as StepStatus))
  );
}

/**
 * Save the progress of `state` under `key`. Never throws (storage may be unavailable).
 *
 * @param key - Session identity (route + options).
 * @param state - Current session state.
 * @param now - Epoch ms used as `savedAt`.
 */
export function saveSession(key: string, state: SessionState, now = Date.now()): void {
  const snapshot: SavedSession = {
    key,
    planSignature: planSignature(state.plan),
    savedAt: now,
    stepIndex: state.stepIndex,
    status: state.status,
    timer: state.timer,
    stepStatus: state.stepStatus,
  };
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full or unavailable — the session just won't survive a reload.
  }
}

/**
 * Restore a saved session for `key` and `plan`.
 *
 * @returns The restored state, or `null` when nothing valid is saved for this exact
 *   session (different key, changed plan, too old, finished, or corrupt).
 */
export function loadSession(key: string, plan: SessionPlan, now = Date.now()): SessionState | null {
  let parsed: unknown;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === null) return null;
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isSavedSession(parsed)) return null;
  if (parsed.key !== key || parsed.planSignature !== planSignature(plan)) return null;
  if (now - parsed.savedAt > SESSION_MAX_AGE_MS || parsed.savedAt > now + 60_000) return null;
  if (parsed.status === 'done') return null;
  if (parsed.stepStatus.length !== plan.steps.length) return null;
  const stepIndex = Math.trunc(parsed.stepIndex);
  if (stepIndex < 0 || stepIndex >= plan.steps.length) return null;
  const timer = parsed.status === 'ready' ? null : parsed.timer;
  if (parsed.status !== 'ready' && !timer) return null;
  return { plan, stepIndex, status: parsed.status, timer, stepStatus: [...parsed.stepStatus] };
}

/** Forget the saved session (after finishing or exiting). Never throws. */
export function clearSavedSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}
