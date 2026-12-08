import { act, renderHook } from '@testing-library/react';
import type { ExerciseId } from '@/types';
import { beep, vibrate } from './audio';
import { buildSessionPlan } from './plan';
import { FIXTURE_PROGRAM, FULL_OPTIONS } from './testFixtures';
import { useSession } from './useSession';
import { useWakeLock } from './useWakeLock';

vi.mock('@/data', async () => {
  const { FIXTURE_LEG_DOMINANT: legs } = await import('./testFixtures');
  return {
    getExercise: (id: ExerciseId) => ({ id, isLegDominant: legs.includes(id) }),
  };
});

vi.mock('./audio', () => ({ beep: vi.fn(), vibrate: vi.fn(), unlockAudio: vi.fn() }));

const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);

describe('useSession', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
    vi.mocked(beep).mockClear();
    vi.mocked(vibrate).mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts a rest down to zero, ticks 3-2-1 and moves to ready', () => {
    const { result } = renderHook(() => useSession(plan, 2));
    expect(result.current.step?.itemId).toBe('male-A-1');

    act(() => result.current.completeStep());
    expect(result.current.state.status).toBe('resting');
    expect(result.current.remainingMs).toBe(90_000);

    act(() => vi.advanceTimersByTime(30_000));
    expect(result.current.remainingMs).toBe(60_000);
    expect(beep).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(57_000));
    expect(result.current.remainingMs).toBe(3_000);

    act(() => vi.advanceTimersByTime(2_750));
    expect(vi.mocked(beep).mock.calls.filter(([k]) => k === 'tick')).toHaveLength(3);
    expect(result.current.state.status).toBe('resting');

    act(() => vi.advanceTimersByTime(250));
    expect(result.current.state.status).toBe('ready');
    expect(result.current.state.stepIndex).toBe(3);
    expect(result.current.remainingMs).toBe(0);
    expect(beep).toHaveBeenCalledWith('end');
    expect(vibrate).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(5_000));
    expect(vi.mocked(beep).mock.calls.filter(([k]) => k === 'end')).toHaveLength(1);
  });

  it('elapses immediately after the clock jumps (backgrounded tab)', () => {
    const { result } = renderHook(() => useSession(plan, 2));
    act(() => result.current.completeStep());
    act(() => {
      vi.setSystemTime(Date.now() + 10 * 60_000);
      vi.advanceTimersByTime(250);
    });
    expect(result.current.state.status).toBe('ready');
  });

  it('pauses, adjusts and resumes', () => {
    const { result } = renderHook(() => useSession(plan, 2));
    act(() => result.current.completeStep());
    act(() => vi.advanceTimersByTime(10_000));
    act(() => result.current.pause());
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.remainingMs).toBe(80_000);
    act(() => result.current.adjust(-30));
    expect(result.current.remainingMs).toBe(50_000);
    act(() => result.current.resume());
    act(() => vi.advanceTimersByTime(50_000));
    expect(result.current.state.status).toBe('ready');
  });

  it('chains timed stretches with work timers', () => {
    const { result } = renderHook(() => useSession(plan));
    act(() => result.current.skipPhase()); // warm-up
    act(() => result.current.skipPhase()); // workout
    // Stretching waits for the user.
    expect(result.current.state).toMatchObject({ status: 'ready', stepIndex: 19 });
    expect(result.current.step?.side).toBe('left');
    act(() => result.current.startWork());
    expect(result.current.state.status).toBe('working');
    act(() => vi.advanceTimersByTime(30_000));
    expect(result.current.step?.side).toBe('right');
    act(() => vi.advanceTimersByTime(30_000));
    act(() => vi.advanceTimersByTime(45_000));
    expect(result.current.state.status).toBe('done');
    expect(result.current.step).toBeNull();
  });

  it('exposes navigation actions', () => {
    const { result } = renderHook(() => useSession(plan));
    act(() => result.current.skipPhase());
    expect(result.current.state.stepIndex).toBe(2);
    act(() => result.current.nextItem());
    expect(result.current.state.stepIndex).toBe(6);
    act(() => result.current.previousItem());
    expect(result.current.state.stepIndex).toBe(2);
    act(() => result.current.goToStep(9));
    expect(result.current.nextStep?.side).toBe('right');
    act(() => result.current.startWork());
    expect(result.current.state.status).toBe('working');
    act(() => result.current.completeStep());
    act(() => result.current.goToStep(2));
    act(() => result.current.completeStep());
    act(() => result.current.skipRest());
    expect(result.current.state).toMatchObject({ status: 'ready', stepIndex: 3 });
    act(() => result.current.skipItem());
    expect(result.current.state.stepStatus.slice(2, 6)).toEqual([
      'done',
      'skipped',
      'skipped',
      'skipped',
    ]);
    expect(result.current.state).toMatchObject({ status: 'ready', stepIndex: 6 });
  });
});

describe('useWakeLock', () => {
  const original = Object.getOwnPropertyDescriptor(navigator, 'wakeLock');
  afterEach(() => {
    if (original) Object.defineProperty(navigator, 'wakeLock', original);
    else Reflect.deleteProperty(navigator, 'wakeLock');
  });

  it('is a no-op without the API', () => {
    expect(() => renderHook(() => useWakeLock(true)).unmount()).not.toThrow();
  });

  it('acquires, re-acquires on visibility and releases', async () => {
    const release = vi.fn(() => Promise.resolve());
    const sentinel = { released: false, release };
    const request = vi.fn(() => Promise.resolve(sentinel));
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });

    const { rerender, unmount } = renderHook(({ on }) => useWakeLock(on), {
      initialProps: { on: true },
    });
    await act(async () => {});
    expect(request).toHaveBeenCalledWith('screen');

    sentinel.released = true;
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(request).toHaveBeenCalledTimes(2);

    rerender({ on: false });
    expect(release).toHaveBeenCalled();
    unmount();
  });
});
