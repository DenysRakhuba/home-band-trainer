import { act, renderHook } from '@testing-library/react';
import type { ExerciseId, SessionState } from '@/types';
import {
  clearSavedSession,
  loadSession,
  planSignature,
  saveSession,
  SESSION_MAX_AGE_MS,
  SESSION_STORAGE_KEY,
} from './persistence';
import { buildSessionPlan } from './plan';
import { createSessionState, sessionReducer } from './reducer';
import { FIXTURE_PROGRAM, FULL_OPTIONS, WORKOUT_ONLY } from './testFixtures';
import { useSession } from './useSession';

vi.mock('@/data', async () => {
  const { FIXTURE_LEG_DOMINANT: legs } = await import('./testFixtures');
  return {
    getExercise: (id: ExerciseId) => ({ id, isLegDominant: legs.includes(id) }),
  };
});

vi.mock('./audio', () => ({ beep: vi.fn(), vibrate: vi.fn(), unlockAudio: vi.fn() }));

const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
const KEY = 'male/A/regular';
const T0 = Date.UTC(2026, 0, 1, 10);

/** A resting state a few steps into the plan. */
function restingState(): SessionState {
  let s = createSessionState(plan, 0);
  s = sessionReducer(s, { type: 'skipPhase' });
  return sessionReducer(s, { type: 'completeStep', now: T0 });
}

describe('session persistence', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips progress including a running timer', () => {
    const s = restingState();
    expect(s.status).toBe('resting');
    saveSession(KEY, s, T0);
    expect(loadSession(KEY, plan, T0 + 1000)).toEqual(s);
  });

  it('ignores another session key', () => {
    saveSession(KEY, restingState(), T0);
    expect(loadSession('female/B/regular', plan, T0)).toBeNull();
  });

  it('ignores a snapshot of a different plan', () => {
    saveSession(KEY, restingState(), T0);
    const other = buildSessionPlan(FIXTURE_PROGRAM, 'A', WORKOUT_ONLY);
    expect(planSignature(other)).not.toBe(planSignature(plan));
    expect(loadSession(KEY, other, T0)).toBeNull();
  });

  it('ignores stale, finished and corrupt snapshots', () => {
    saveSession(KEY, restingState(), T0);
    expect(loadSession(KEY, plan, T0 + SESSION_MAX_AGE_MS + 1)).toBeNull();

    saveSession(KEY, { ...restingState(), status: 'done', timer: null }, T0);
    expect(loadSession(KEY, plan, T0)).toBeNull();

    localStorage.setItem(SESSION_STORAGE_KEY, '{not json');
    expect(loadSession(KEY, plan, T0)).toBeNull();

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ key: KEY, stepIndex: 'x' }));
    expect(loadSession(KEY, plan, T0)).toBeNull();
  });

  it('uses the v2 storage key', () => {
    expect(SESSION_STORAGE_KEY).toBe('hbt:session:v2');
  });

  it('round-trips per-step status', () => {
    let s = restingState(); // warm-up skipped, first squat set done
    s = sessionReducer(s, { type: 'nextItem' }); // postpone the squats
    expect(s.stepStatus.slice(0, 3)).toEqual(['skipped', 'skipped', 'done']);
    saveSession(KEY, s, T0);
    const raw = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) ?? '{}') as {
      stepStatus?: unknown;
    };
    expect(raw.stepStatus).toEqual(s.stepStatus);
    const loaded = loadSession(KEY, plan, T0 + 1000);
    expect(loaded?.stepStatus).toEqual(s.stepStatus);
    expect(loaded?.stepStatus).not.toBe(s.stepStatus);
    expect(loaded).toEqual(s);
  });

  it('rejects a stepStatus array of the wrong length or with bad values', () => {
    const s = restingState();
    saveSession(KEY, { ...s, stepStatus: s.stepStatus.slice(1) }, T0);
    expect(loadSession(KEY, plan, T0)).toBeNull();
    saveSession(KEY, { ...s, stepStatus: [...s.stepStatus, 'pending'] }, T0);
    expect(loadSession(KEY, plan, T0)).toBeNull();

    saveSession(KEY, s, T0);
    const raw = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) ?? '{}') as Record<
      string,
      unknown
    >;
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ ...raw, stepStatus: s.stepStatus.map(() => 'finished') }),
    );
    expect(loadSession(KEY, plan, T0)).toBeNull();
    const { stepStatus: _omit, ...withoutStatus } = raw;
    void _omit;
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(withoutStatus));
    expect(loadSession(KEY, plan, T0)).toBeNull();
  });

  it('rejects an out-of-range step index', () => {
    saveSession(KEY, { ...restingState(), stepIndex: plan.steps.length + 3 }, T0);
    expect(loadSession(KEY, plan, T0)).toBeNull();
  });

  it('clearSavedSession removes the snapshot', () => {
    saveSession(KEY, restingState(), T0);
    clearSavedSession();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('never throws when storage is unavailable', () => {
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(() => saveSession(KEY, restingState(), T0)).not.toThrow();
    expect(loadSession(KEY, plan, T0)).toBeNull();
    set.mockRestore();
    get.mockRestore();
  });
});

describe('useSession persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(T0);
  });
  afterEach(() => vi.useRealTimers());

  it('saves progress and restores it after a remount', () => {
    const first = renderHook(() => useSession(plan, 0, { persistKey: KEY }));
    expect(first.result.current.restored).toBe(false);
    act(() => first.result.current.skipPhase());
    act(() => first.result.current.completeStep());
    const saved = first.result.current.state;
    first.unmount();

    const second = renderHook(() => useSession(plan, 0, { persistKey: KEY }));
    expect(second.result.current.restored).toBe(true);
    expect(second.result.current.state.stepIndex).toBe(saved.stepIndex);
    expect(second.result.current.state.status).toBe(saved.status);
  });

  it('restart clears the snapshot and returns to the start step', () => {
    const { result } = renderHook(() => useSession(plan, 0, { persistKey: KEY }));
    act(() => result.current.skipPhase());
    act(() => result.current.restart());
    expect(result.current.state.stepIndex).toBe(0);
    expect(result.current.state.status).toBe('ready');
    expect(result.current.state.stepStatus.every((x) => x === 'pending')).toBe(true);
  });

  it('does not touch storage without a persist key', () => {
    const { result } = renderHook(() => useSession(plan));
    act(() => result.current.skipPhase());
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
