import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { SessionPlan, SessionState, SessionStep } from '@/types';
import { beep, vibrate } from './audio';
import { clearSavedSession, loadSession, saveSession } from './persistence';
import {
  createSessionState,
  getCurrentStep,
  getNextStep,
  getRemainingMs,
  sessionReducer,
} from './reducer';

/** How often the running countdown is refreshed, ms. */
export const TIMER_TICK_MS = 250;

/** Vibration pattern played when a countdown ends. */
export const END_VIBRATION: number[] = [200, 100, 200];

/** Rest seconds at which a short tick beep plays. */
const REST_TICK_SECONDS = [3, 2, 1];

/** Value returned by {@link useSession}. */
export interface UseSessionResult {
  /** Full reducer state. */
  state: SessionState;
  /** Current step (during rest: the step that comes next); `null` when done. */
  step: SessionStep | null;
  /** Step after the current one; `null` when none. */
  nextStep: SessionStep | null;
  /** Remaining ms of the active countdown (0 without one), refreshed every 250 ms. */
  remainingMs: number;
  /** Start the work countdown of the current timed step. */
  startWork: () => void;
  /** Mark the current step done. */
  completeStep: () => void;
  /** End the rest early (auto-starts the next hold if it auto-advances). */
  skipRest: () => void;
  /** Add/remove seconds from the active countdown. */
  adjust: (deltaSec: number) => void;
  /** Pause the active countdown. */
  pause: () => void;
  /** Resume a paused countdown. */
  resume: () => void;
  /** Jump to the next row / guided step. */
  nextItem: () => void;
  /** Jump to the start of the current row, or to the previous row. */
  previousItem: () => void;
  /** Jump to a step index. */
  goToStep: (stepIndex: number) => void;
  /** Skip the rest of the current phase. */
  skipPhase: () => void;
  /** Skip the whole current exercise (it won't be offered again automatically). */
  skipItem: () => void;
  /** True when the state was restored from a saved session on mount. */
  restored: boolean;
  /** Drop the saved progress and go back to the start step. */
  restart: () => void;
}

/** Options of {@link useSession}. */
export interface UseSessionOptions {
  /**
   * When set, progress is saved to localStorage under this identity after every change
   * and restored on mount (same key + unchanged plan), so a reload or an accidental
   * exit doesn't lose the session. Cleared when the session is done.
   */
  persistKey?: string;
}

/**
 * Session player hook: owns the session reducer and drives its countdowns.
 *
 * While a countdown runs it refreshes `remainingMs` every 250 ms from `Date.now()`
 * and dispatches `timerElapsed` once it reaches zero, playing the end cue
 * (`beep('end')` + vibration). Rest countdowns also tick at 3, 2 and 1 s.
 *
 * @param plan - Plan to run (read on mount; remount the player for a different plan).
 * @param startStepIndex - Step to start at.
 * @param options - Persistence options.
 * @returns State, derived values and bound actions.
 */
export function useSession(
  plan: SessionPlan,
  startStepIndex = 0,
  options: UseSessionOptions = {},
): UseSessionResult {
  const { persistKey } = options;
  const [initial] = useState(() => {
    const saved = persistKey ? loadSession(persistKey, plan) : null;
    return { state: saved ?? createSessionState(plan, startStepIndex), restored: saved !== null };
  });
  const [state, dispatch] = useReducer(sessionReducer, initial.state);
  const [now, setNow] = useState(() => Date.now());
  const { timer } = state;

  // Cue bookkeeping per countdown instance (reset whenever the timer object changes).
  const elapsedSentRef = useRef(false);
  const ticksPlayedRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    elapsedSentRef.current = false;
    ticksPlayedRef.current = new Set();
    setNow(Date.now());
    if (!timer || timer.endsAt === null) return undefined;

    const tick = (): void => {
      const t = Date.now();
      setNow(t);
      const remaining = getRemainingMs(timer, t);
      if (remaining <= 0) {
        if (!elapsedSentRef.current) {
          elapsedSentRef.current = true;
          beep('end');
          vibrate(END_VIBRATION);
          dispatch({ type: 'timerElapsed', now: t });
        }
        return;
      }
      if (timer.kind === 'rest') {
        const secondsLeft = Math.ceil(remaining / 1000);
        if (REST_TICK_SECONDS.includes(secondsLeft) && !ticksPlayedRef.current.has(secondsLeft)) {
          ticksPlayedRef.current.add(secondsLeft);
          beep('tick');
        }
      }
    };

    const id = setInterval(tick, TIMER_TICK_MS);
    return () => clearInterval(id);
  }, [timer]);

  // Save progress after every change; forget it once the session is finished.
  useEffect(() => {
    if (!persistKey) return;
    if (state.status === 'done') clearSavedSession();
    else saveSession(persistKey, state);
  }, [persistKey, state]);

  const actions = useMemo(
    () => ({
      startWork: () => dispatch({ type: 'startWork', now: Date.now() }),
      completeStep: () => dispatch({ type: 'completeStep', now: Date.now() }),
      skipRest: () => dispatch({ type: 'skipRest', now: Date.now() }),
      adjust: (deltaSec: number) => dispatch({ type: 'adjustTimer', deltaSec, now: Date.now() }),
      pause: () => dispatch({ type: 'pauseTimer', now: Date.now() }),
      resume: () => dispatch({ type: 'resumeTimer', now: Date.now() }),
      nextItem: () => dispatch({ type: 'nextItem' }),
      previousItem: () => dispatch({ type: 'previousItem' }),
      goToStep: (stepIndex: number) => dispatch({ type: 'goToStep', stepIndex }),
      skipPhase: () => dispatch({ type: 'skipPhase' }),
      skipItem: () => dispatch({ type: 'skipItem' }),
      restart: () => {
        clearSavedSession();
        dispatch({ type: 'reset', stepIndex: startStepIndex });
      },
    }),
    [startStepIndex],
  );

  return {
    state,
    step: getCurrentStep(state),
    nextStep: getNextStep(state),
    restored: initial.restored,
    remainingMs: timer ? Math.min(timer.durationMs, getRemainingMs(timer, now)) : 0,
    ...actions,
  };
}
