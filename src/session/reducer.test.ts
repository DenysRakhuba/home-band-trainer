import type { ExerciseId, SessionState, StepStatus } from '@/types';
import { buildSessionPlan } from './plan';
import {
  createSessionState,
  findNextPendingStep,
  getCurrentStep,
  getNextStep,
  getRemainingMs,
  getSessionItems,
  getSessionProgress,
  sessionReducer,
  type SessionEngineAction,
} from './reducer';
import { FIXTURE_PROGRAM, FULL_OPTIONS } from './testFixtures';

vi.mock('@/data', async () => {
  const { FIXTURE_LEG_DOMINANT: legs } = await import('./testFixtures');
  return {
    getExercise: (id: ExerciseId) => ({ id, isLegDominant: legs.includes(id) }),
  };
});

/*
 * Step layout of the full plan (items = rows / guided steps):
 *  0 warm-up jog (time 60, auto)   1 warm-up pull-apart (reps)
 *  2-5   A-1 squat ×4 (rest 90,90,90,120)
 *  6-8   A-2 push-up ×3 (rest 75,75,120)
 *  9-12  A-3 side plank s1 L/R, s2 L/R (rest null,60,null,120; right sides auto)
 *  13-18 A-4 superset 3 rounds × 2 parts (rest null,60,null,60,null,120)
 *  19-20 hip-flexor stretch L/R (30 s, auto)   21 child's pose (45 s, auto)
 */
const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
const N = plan.steps.length;
const T0 = 1_000_000;

const reduce = (state: SessionState, ...actions: SessionEngineAction[]) =>
  actions.reduce(sessionReducer, state);
const at = (stepIndex: number) => createSessionState(plan, stepIndex);
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** State at `stepIndex` with the given steps already marked. */
function withMarks(
  stepIndex: number,
  marks: { done?: number[]; skipped?: number[] } = {},
): SessionState {
  const stepStatus: StepStatus[] = plan.steps.map(() => 'pending');
  for (const i of marks.done ?? []) stepStatus[i] = 'done';
  for (const i of marks.skipped ?? []) stepStatus[i] = 'skipped';
  return { ...at(stepIndex), stepStatus };
}

/** Every step index except the given ones. */
const allExcept = (...keep: number[]) => range(0, N - 1).filter((i) => !keep.includes(i));

/** Finish the current step the way a user would: end rest if resting, then "Done". */
function finishCurrent(s: SessionState, now = T0): SessionState {
  const ready = s.status === 'resting' ? sessionReducer(s, { type: 'skipRest', now }) : s;
  return sessionReducer(ready, { type: 'completeStep', now });
}

describe('createSessionState', () => {
  it('starts ready at the given (clamped) step with every step pending', () => {
    expect(createSessionState(plan)).toEqual({
      plan,
      stepIndex: 0,
      status: 'ready',
      timer: null,
      stepStatus: plan.steps.map(() => 'pending'),
    });
    expect(createSessionState(plan, 999).stepIndex).toBe(N - 1);
    expect(createSessionState(plan, -3).stepIndex).toBe(0);
  });

  it('is done for an empty plan', () => {
    expect(createSessionState({ ...plan, steps: [] }).status).toBe('done');
  });
});

describe('startWork', () => {
  it('starts a work timer of dose.maxSec on a timed ready step', () => {
    const s = reduce(at(0), { type: 'startWork', now: T0 });
    expect(s.status).toBe('working');
    expect(s.timer).toEqual({
      kind: 'work',
      durationMs: 60_000,
      endsAt: T0 + 60_000,
      pausedRemainingMs: 60_000,
    });
  });

  it('is ignored on rep steps and outside ready', () => {
    const reps = at(1);
    expect(sessionReducer(reps, { type: 'startWork', now: T0 })).toBe(reps);
    const working = reduce(at(0), { type: 'startWork', now: T0 });
    expect(sessionReducer(working, { type: 'startWork', now: T0 + 5 })).toBe(working);
  });
});

describe('findNextPendingStep', () => {
  const status = (marks: { done?: number[]; skipped?: number[] }) => withMarks(0, marks).stepStatus;

  it('prefers the next pending step of the same item', () => {
    expect(findNextPendingStep(plan, status({ done: [2] }), 2)).toBe(3);
    expect(findNextPendingStep(plan, status({ done: [3] }), 3)).toBe(2);
  });

  it('then later items of the phase, then earlier ones (wrap-around)', () => {
    expect(findNextPendingStep(plan, status({ done: range(6, 8) }), 8)).toBe(9);
    expect(findNextPendingStep(plan, status({ done: range(9, 18) }), 18)).toBe(2);
  });

  it('then later phases, then earlier phases', () => {
    expect(findNextPendingStep(plan, status({ done: range(2, 18) }), 18)).toBe(19);
    expect(findNextPendingStep(plan, status({ done: range(2, 21) }), 21)).toBe(0);
  });

  it('can exclude the current item and returns -1 when nothing is pending', () => {
    expect(findNextPendingStep(plan, status({}), 3, false)).toBe(6);
    expect(findNextPendingStep(plan, status({ done: allExcept(4) }), 4, false)).toBe(-1);
    expect(findNextPendingStep(plan, status({ done: allExcept() }), 4)).toBe(-1);
  });
});

describe('completeStep', () => {
  it('marks the step done, starts rest and advances to the next set', () => {
    const s = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(s.stepStatus[2]).toBe('done');
    expect(s).toMatchObject({ status: 'resting', stepIndex: 3 });
    expect(s.timer).toMatchObject({ kind: 'rest', durationMs: 90_000, endsAt: T0 + 90_000 });
  });

  it('advances directly to ready without rest', () => {
    const s = reduce(at(13), { type: 'completeStep', now: T0 });
    expect(s).toMatchObject({ status: 'ready', stepIndex: 14, timer: null });
  });

  it('chains from the left to the right side without rest', () => {
    const s = reduce(at(9), { type: 'completeStep', now: T0 });
    expect(s).toMatchObject({ status: 'working', stepIndex: 10 });
    expect(s.timer).toMatchObject({ kind: 'work', durationMs: 30_000, endsAt: T0 + 30_000 });
  });

  it('completes a working step early and chains from that moment', () => {
    const s = reduce(
      at(9),
      { type: 'startWork', now: T0 },
      { type: 'completeStep', now: T0 + 1000 },
    );
    expect(s).toMatchObject({ status: 'working', stepIndex: 10 });
    expect(s.timer?.endsAt).toBe(T0 + 1000 + 30_000);
  });

  it('drops the rest and does not auto-start across a phase change', () => {
    const s = reduce(withMarks(18, { done: range(2, 17) }), { type: 'completeStep', now: T0 });
    expect(plan.steps[18]?.restAfterSec).toBe(120);
    expect(s).toMatchObject({ stepIndex: 19, status: 'ready', timer: null });
  });

  it('does not auto-start after a rep step, even when the target auto-advances', () => {
    // Pull-apart (reps) done first → wraps back to the timed jog in the same phase.
    const s = reduce(at(1), { type: 'completeStep', now: T0 });
    expect(s).toMatchObject({ stepIndex: 0, status: 'ready', timer: null });
  });

  it('does not auto-start a non-auto-advancing next step after a timed step', () => {
    const s = reduce(at(0), { type: 'startWork', now: T0 }, { type: 'completeStep', now: T0 + 5 });
    expect(s).toMatchObject({ stepIndex: 1, status: 'ready', timer: null });
  });

  it('wraps to an earlier pending item of the same phase and chains timed holds', () => {
    // Child's pose done first → back to the hip-flexor stretch, which auto-starts.
    const s = reduce(withMarks(21, { done: range(0, 18) }), { type: 'completeStep', now: T0 });
    expect(s).toMatchObject({ stepIndex: 19, status: 'working' });
  });

  it('finishes the session when nothing is pending', () => {
    const s = reduce(withMarks(21, { done: allExcept(21) }), { type: 'completeStep', now: T0 });
    expect(s).toMatchObject({ status: 'done', timer: null, stepIndex: N });
    expect(s.stepStatus.every((x) => x === 'done')).toBe(true);
    expect(getCurrentStep(s)).toBeNull();
  });

  it('finishes even when some steps were skipped', () => {
    const s = reduce(withMarks(21, { skipped: allExcept(21) }), { type: 'completeStep', now: T0 });
    expect(s.status).toBe('done');
  });

  it('is ignored while resting or done', () => {
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(sessionReducer(resting, { type: 'completeStep', now: T0 })).toBe(resting);
    const done = reduce(withMarks(21, { done: allExcept(21) }), { type: 'completeStep', now: T0 });
    expect(sessionReducer(done, { type: 'completeStep', now: T0 })).toBe(done);
  });
});

describe('any-order scenario', () => {
  it('a postponed row comes back after the last row, before stretching', () => {
    let s = reduce(at(0), { type: 'skipPhase' }); // straight to the workout
    expect(s.stepIndex).toBe(2);
    for (let i = 0; i < 4; i++) s = finishCurrent(s); // row 1: 4 squat sets
    expect(s).toMatchObject({ status: 'resting', stepIndex: 6 });
    s = reduce(s, { type: 'skipRest', now: T0 });
    s = reduce(s, { type: 'nextItem' }); // postpone row 2 (push-ups)
    expect(s).toMatchObject({ stepIndex: 9, status: 'ready' });
    expect(s.stepStatus.slice(6, 9)).toEqual(['pending', 'pending', 'pending']);

    // Rows 3 and 4.
    while (s.stepIndex !== 6 || s.status === 'working') s = finishCurrent(s);
    // After the plan-order last row: back to row 2, with the between-rows rest.
    expect(s.stepStatus.slice(9, 19).every((x) => x === 'done')).toBe(true);
    expect(s).toMatchObject({ stepIndex: 6, status: 'resting' });
    expect(s.timer).toMatchObject({ kind: 'rest', durationMs: 120_000 });
    expect(getCurrentStep(s)?.phase).toBe('workout');

    // Row 2: three sets; then stretching starts without rest.
    s = finishCurrent(s);
    s = finishCurrent(s);
    expect(s.stepIndex).toBe(8);
    s = finishCurrent(s);
    expect(s).toMatchObject({ stepIndex: 19, status: 'ready', timer: null });
    expect(getSessionProgress(s)).toEqual({ completedSteps: 19, totalSteps: N });
  });

  it('a skipped row never comes back automatically', () => {
    let s = reduce(at(6), { type: 'skipItem' });
    expect(s).toMatchObject({ stepIndex: 9, status: 'ready' });
    s = { ...s, stepStatus: s.stepStatus.map((x, i) => (i >= 2 && i <= 5 ? 'done' : x)) };
    while (s.status !== 'done' && getCurrentStep(s)?.phase === 'workout') s = finishCurrent(s);
    expect(s.stepIndex).toBe(19);
    expect(s.stepStatus.slice(6, 9)).toEqual(['skipped', 'skipped', 'skipped']);
  });
});

describe('timerElapsed', () => {
  it('ends rest into ready', () => {
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    const s = sessionReducer(resting, { type: 'timerElapsed', now: T0 + 90_000 });
    expect(s).toMatchObject({ status: 'ready', stepIndex: 3, timer: null });
  });

  it('completes a work step like completeStep', () => {
    const working = reduce(withMarks(12, { done: [9, 10, 11] }), { type: 'startWork', now: T0 });
    const s = sessionReducer(working, { type: 'timerElapsed', now: T0 + 30_000 });
    expect(s.stepStatus[12]).toBe('done');
    expect(s).toMatchObject({ status: 'resting', stepIndex: 13 });
    expect(s.timer).toMatchObject({ kind: 'rest', durationMs: 120_000 });
  });

  it('chains timed stretches hands-free to done', () => {
    let s = reduce(withMarks(19, { done: range(0, 18) }), { type: 'startWork', now: T0 });
    s = sessionReducer(s, { type: 'timerElapsed', now: T0 + 30_000 });
    expect(s).toMatchObject({ stepIndex: 20, status: 'working' });
    expect(s.timer?.endsAt).toBe(T0 + 60_000);
    s = sessionReducer(s, { type: 'timerElapsed', now: T0 + 60_000 });
    expect(s).toMatchObject({ stepIndex: 21, status: 'working' });
    expect(s.timer?.durationMs).toBe(45_000);
    s = sessionReducer(s, { type: 'timerElapsed', now: T0 + 105_000 });
    expect(s.status).toBe('done');
  });

  it('does not auto-start a workout step after rest, even if it auto-advances', () => {
    const p = {
      ...plan,
      steps: plan.steps.map((st, i) =>
        i === 3
          ? { ...st, autoAdvance: true, dose: { kind: 'time' as const, minSec: 10, maxSec: 10 } }
          : st,
      ),
    };
    const resting = sessionReducer(createSessionState(p, 2), { type: 'completeStep', now: T0 });
    const s = sessionReducer(resting, { type: 'timerElapsed', now: T0 + 90_000 });
    expect(s).toMatchObject({ status: 'ready', stepIndex: 3, timer: null });
  });

  it('anchors the follow-up rest at the real end of a late work timer', () => {
    const working = reduce(withMarks(12, { done: [9, 10, 11] }), { type: 'startWork', now: T0 });
    const s = sessionReducer(working, { type: 'timerElapsed', now: T0 + 330_000 });
    expect(s).toMatchObject({ status: 'resting', stepIndex: 13 });
    expect(s.timer).toMatchObject({ kind: 'rest', endsAt: T0 + 30_000 + 120_000 });
  });

  it('anchors a chained work timer at the real end of the previous hold', () => {
    const working = reduce(at(19), { type: 'startWork', now: T0 });
    let s = sessionReducer(working, { type: 'timerElapsed', now: T0 + 80_000 });
    expect(s).toMatchObject({ stepIndex: 20, status: 'working' });
    expect(s.timer?.endsAt).toBe(T0 + 60_000);
    s = sessionReducer(s, { type: 'timerElapsed', now: T0 + 80_250 });
    expect(s).toMatchObject({ stepIndex: 21, status: 'working' });
    expect(s.timer?.endsAt).toBe(T0 + 60_000 + 45_000);
  });

  it('uses now (not endsAt) for an elapsed tick that arrives slightly early', () => {
    const working = reduce(withMarks(12, { done: [9, 10, 11] }), { type: 'startWork', now: T0 });
    const s = sessionReducer(working, { type: 'timerElapsed', now: T0 + 29_900 });
    expect(s.timer?.endsAt).toBe(T0 + 29_900 + 120_000);
  });

  it('ignores stale ticks and missing/paused timers', () => {
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(sessionReducer(resting, { type: 'timerElapsed', now: T0 + 89_000 })).toBe(resting);
    expect(sessionReducer(resting, { type: 'timerElapsed', now: T0 + 89_749 })).toBe(resting);
    expect(sessionReducer(resting, { type: 'timerElapsed', now: T0 + 89_750 }).status).toBe(
      'ready',
    );
    const ready = at(1);
    expect(sessionReducer(ready, { type: 'timerElapsed', now: T0 })).toBe(ready);
    const paused = sessionReducer(resting, { type: 'pauseTimer', now: T0 });
    expect(sessionReducer(paused, { type: 'timerElapsed', now: T0 + 1e9 })).toBe(paused);
  });
});

describe('skipRest', () => {
  it('goes to ready', () => {
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(sessionReducer(resting, { type: 'skipRest', now: T0 })).toMatchObject({
      status: 'ready',
      stepIndex: 3,
      timer: null,
    });
  });

  it('leaves an auto-advancing workout step in ready', () => {
    const p = {
      ...plan,
      steps: plan.steps.map((st, i) =>
        i === 3
          ? { ...st, autoAdvance: true, dose: { kind: 'time' as const, minSec: 10, maxSec: 10 } }
          : st,
      ),
    };
    const resting = sessionReducer(createSessionState(p, 2), { type: 'completeStep', now: T0 });
    expect(sessionReducer(resting, { type: 'skipRest', now: T0 + 5 })).toMatchObject({
      status: 'ready',
      timer: null,
    });
  });

  it('is ignored when not resting', () => {
    const s = at(1);
    expect(sessionReducer(s, { type: 'skipRest', now: T0 })).toBe(s);
  });
});

describe('adjustTimer / pause / resume', () => {
  const resting = reduce(at(2), { type: 'completeStep', now: T0 }); // 90 s rest

  it('adds and removes seconds on a running timer', () => {
    const plus = sessionReducer(resting, { type: 'adjustTimer', deltaSec: 15, now: T0 + 10_000 });
    expect(plus.timer).toMatchObject({ durationMs: 105_000, endsAt: T0 + 105_000 });
    const minus = sessionReducer(resting, { type: 'adjustTimer', deltaSec: -15, now: T0 + 10_000 });
    expect(minus.timer).toMatchObject({ durationMs: 75_000, endsAt: T0 + 75_000 });
  });

  it('never leaves less than 1 s', () => {
    const s = sessionReducer(resting, { type: 'adjustTimer', deltaSec: -120, now: T0 + 10_000 });
    expect(getRemainingMs(s.timer, T0 + 10_000)).toBe(1000);
    expect(s.timer?.durationMs).toBe(11_000);
  });

  it('adjusts a paused timer', () => {
    const paused = sessionReducer(resting, { type: 'pauseTimer', now: T0 + 30_000 });
    expect(paused.timer).toMatchObject({ endsAt: null, pausedRemainingMs: 60_000 });
    const s = sessionReducer(paused, { type: 'adjustTimer', deltaSec: 10, now: T0 + 50_000 });
    expect(s.timer).toMatchObject({ endsAt: null, pausedRemainingMs: 70_000, durationMs: 100_000 });
  });

  it('pauses and resumes keeping the remaining time', () => {
    const paused = sessionReducer(resting, { type: 'pauseTimer', now: T0 + 30_000 });
    expect(getRemainingMs(paused.timer, T0 + 999_999)).toBe(60_000);
    expect(sessionReducer(paused, { type: 'pauseTimer', now: T0 })).toBe(paused);
    const resumed = sessionReducer(paused, { type: 'resumeTimer', now: T0 + 100_000 });
    expect(resumed.timer?.endsAt).toBe(T0 + 160_000);
    expect(sessionReducer(resumed, { type: 'resumeTimer', now: T0 })).toBe(resumed);
    expect(resumed.status).toBe('resting');
  });

  it('ignores timer actions without a timer', () => {
    const s = at(1);
    expect(sessionReducer(s, { type: 'adjustTimer', deltaSec: 5, now: T0 })).toBe(s);
    expect(sessionReducer(s, { type: 'pauseTimer', now: T0 })).toBe(s);
    expect(sessionReducer(s, { type: 'resumeTimer', now: T0 })).toBe(s);
  });
});

describe('nextItem (postpone)', () => {
  it('goes to the next item with pending steps and keeps the current one pending', () => {
    const s = reduce(at(3), { type: 'nextItem' });
    expect(s).toMatchObject({ stepIndex: 6, status: 'ready' });
    expect(s.stepStatus.every((x) => x === 'pending')).toBe(true);
    expect(reduce(at(9), { type: 'nextItem' }).stepIndex).toBe(13);
  });

  it('wraps within the phase before moving to the next phase', () => {
    expect(reduce(at(15), { type: 'nextItem' }).stepIndex).toBe(2);
    expect(reduce(at(1), { type: 'nextItem' }).stepIndex).toBe(0);
    const s = reduce(withMarks(15, { done: range(2, 12) }), { type: 'nextItem' });
    expect(s).toMatchObject({ stepIndex: 19, status: 'ready', timer: null });
  });

  it('skips over fully done items', () => {
    expect(reduce(withMarks(3, { done: range(6, 8) }), { type: 'nextItem' }).stepIndex).toBe(9);
  });

  it('stays when nothing else is pending', () => {
    const only = withMarks(21, { done: allExcept(21) });
    expect(sessionReducer(only, { type: 'nextItem' })).toBe(only);
    const working = reduce(only, { type: 'startWork', now: T0 });
    expect(sessionReducer(working, { type: 'nextItem' })).toMatchObject({
      stepIndex: 21,
      status: 'ready',
      timer: null,
    });
  });

  it('while resting between sets of a row, postpones the row', () => {
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(resting.stepIndex).toBe(3);
    expect(sessionReducer(resting, { type: 'nextItem' })).toMatchObject({
      stepIndex: 6,
      timer: null,
      status: 'ready',
    });
  });

  it('while resting before a fresh row, just ends the rest', () => {
    const resting = reduce(withMarks(5, { done: [2, 3, 4] }), { type: 'completeStep', now: T0 });
    expect(resting).toMatchObject({ status: 'resting', stepIndex: 6 });
    expect(sessionReducer(resting, { type: 'nextItem' })).toMatchObject({
      stepIndex: 6,
      timer: null,
      status: 'ready',
    });
  });

  it('clears a running work timer', () => {
    const working = reduce(at(9), { type: 'startWork', now: T0 });
    expect(sessionReducer(working, { type: 'nextItem' })).toMatchObject({
      stepIndex: 13,
      timer: null,
      status: 'ready',
    });
  });

  it('is ignored when done', () => {
    const done = reduce(withMarks(21, { done: allExcept(21) }), { type: 'completeStep', now: T0 });
    expect(sessionReducer(done, { type: 'nextItem' })).toBe(done);
  });
});

describe('previousItem', () => {
  it('goes to the nearest earlier item with pending steps, at its first pending step', () => {
    expect(reduce(at(6), { type: 'previousItem' }).stepIndex).toBe(2);
    expect(reduce(at(4), { type: 'previousItem' }).stepIndex).toBe(1);
    expect(reduce(withMarks(9, { done: [6] }), { type: 'previousItem' }).stepIndex).toBe(7);
    expect(reduce(withMarks(9, { done: range(2, 8) }), { type: 'previousItem' }).stepIndex).toBe(1);
    expect(reduce(at(19), { type: 'previousItem' })).toMatchObject({
      stepIndex: 13,
      status: 'ready',
    });
  });

  it('is a no-op without an earlier pending item (no wrap)', () => {
    const first = at(0);
    expect(sessionReducer(first, { type: 'previousItem' })).toBe(first);
    const s = withMarks(9, { done: range(0, 8) });
    expect(sessionReducer(s, { type: 'previousItem' })).toBe(s);
  });

  it('clears a running timer', () => {
    const resting = reduce(withMarks(5, { done: [2, 3, 4] }), { type: 'completeStep', now: T0 });
    expect(sessionReducer(resting, { type: 'previousItem' })).toMatchObject({
      stepIndex: 1,
      status: 'ready',
      timer: null,
    });
  });
});

describe('goToStep', () => {
  it('opens the item at its first pending step, clears the timer, no auto-start', () => {
    const working = reduce(at(0), { type: 'startWork', now: T0 });
    expect(reduce(working, { type: 'goToStep', stepIndex: 19 })).toMatchObject({
      stepIndex: 19,
      status: 'ready',
      timer: null,
    });
    expect(reduce(working, { type: 'goToStep', stepIndex: 4 }).stepIndex).toBe(2);
    expect(reduce(working, { type: 'goToStep', stepIndex: 500 }).stepIndex).toBe(21);
    expect(reduce(working, { type: 'goToStep', stepIndex: -1 }).stepIndex).toBe(0);
  });

  it('resumes a partially done item at its next set', () => {
    const s = reduce(withMarks(9, { done: [2, 3] }), { type: 'goToStep', stepIndex: 2 });
    expect(s).toMatchObject({ stepIndex: 4, status: 'ready' });
  });

  it('reopens a skipped item', () => {
    const skipped = reduce(at(6), { type: 'skipItem' });
    expect(skipped.stepStatus.slice(6, 9)).toEqual(['skipped', 'skipped', 'skipped']);
    const s = reduce(skipped, { type: 'goToStep', stepIndex: 7 });
    expect(s).toMatchObject({ stepIndex: 6, status: 'ready' });
    expect(s.stepStatus.slice(6, 9)).toEqual(['pending', 'pending', 'pending']);
  });

  it('reopens only the skipped steps of a partly done, skipped item', () => {
    const skipped = reduce(withMarks(3, { done: [2] }), { type: 'skipItem' });
    const s = reduce(skipped, { type: 'goToStep', stepIndex: 2 });
    expect(s.stepIndex).toBe(3);
    expect(s.stepStatus.slice(2, 6)).toEqual(['done', 'pending', 'pending', 'pending']);
  });

  it('ignores a fully done item', () => {
    const s = withMarks(9, { done: range(2, 5) });
    expect(sessionReducer(s, { type: 'goToStep', stepIndex: 3 })).toBe(s);
  });
});

describe('skipItem', () => {
  it('skips the remaining steps of the current item and moves on without rest', () => {
    const s = reduce(withMarks(3, { done: [2] }), { type: 'skipItem' });
    expect(s.stepStatus.slice(2, 6)).toEqual(['done', 'skipped', 'skipped', 'skipped']);
    expect(s).toMatchObject({ stepIndex: 6, status: 'ready', timer: null });
  });

  it('works while working (no auto-start of the next hold)', () => {
    const working = reduce(withMarks(19, { done: range(0, 18) }), {
      type: 'startWork',
      now: T0,
    });
    const s = reduce(working, { type: 'skipItem' });
    expect(s.stepStatus.slice(19, 21)).toEqual(['skipped', 'skipped']);
    expect(s).toMatchObject({ stepIndex: 21, status: 'ready', timer: null });
  });

  it('while resting, skips the upcoming item', () => {
    const resting = reduce(withMarks(5, { done: [2, 3, 4] }), { type: 'completeStep', now: T0 });
    const s = reduce(resting, { type: 'skipItem' });
    expect(s.stepStatus.slice(6, 9)).toEqual(['skipped', 'skipped', 'skipped']);
    expect(s).toMatchObject({ stepIndex: 9, status: 'ready', timer: null });
  });

  it('ends the session when it skips the last pending item', () => {
    const s = reduce(withMarks(19, { done: allExcept(19, 20) }), { type: 'skipItem' });
    expect(s.status).toBe('done');
    expect(getSessionProgress(s)).toEqual({ completedSteps: N, totalSteps: N });
  });
});

describe('skipPhase', () => {
  it('skips the pending steps of the current phase and moves on', () => {
    const s = reduce(at(0), { type: 'skipPhase' });
    expect(s.stepStatus.slice(0, 2)).toEqual(['skipped', 'skipped']);
    expect(s).toMatchObject({ stepIndex: 2, status: 'ready' });
    const w = reduce(withMarks(7, { done: [2, 3] }), { type: 'skipPhase' });
    expect(w.stepIndex).toBe(19);
    expect(w.stepStatus.slice(2, 4)).toEqual(['done', 'done']);
    expect(w.stepStatus.slice(4, 19).every((x) => x === 'skipped')).toBe(true);
  });

  it('goes back to an earlier phase with pending steps, or finishes', () => {
    expect(reduce(at(20), { type: 'skipPhase' })).toMatchObject({ stepIndex: 0, status: 'ready' });
    expect(reduce(withMarks(20, { done: range(0, 18) }), { type: 'skipPhase' }).status).toBe(
      'done',
    );
  });
});

describe('reset', () => {
  it('returns a fresh state at the given step', () => {
    const progressed = reduce(at(0), { type: 'skipPhase' }, { type: 'completeStep', now: T0 });
    expect(reduce(progressed, { type: 'reset', stepIndex: 3 })).toEqual(
      createSessionState(plan, 3),
    );
  });
});

describe('selectors', () => {
  it('getCurrentStep / getNextStep', () => {
    expect(getCurrentStep(at(2))?.key).toBe(plan.steps[2]?.key);
    expect(getNextStep(at(2))?.key).toBe(plan.steps[3]?.key);
    // Where completing the current step leads (postponed row, phase change, end).
    expect(getNextStep(withMarks(18, { done: range(9, 17) }))?.key).toBe(plan.steps[2]?.key);
    expect(getNextStep(withMarks(18, { done: range(2, 17) }))?.key).toBe(plan.steps[19]?.key);
    expect(getNextStep(withMarks(21, { done: allExcept(21) }))).toBeNull();
  });

  it('getRemainingMs', () => {
    expect(getRemainingMs(null, T0)).toBe(0);
    const timer = {
      kind: 'rest' as const,
      durationMs: 10_000,
      endsAt: T0 + 10_000,
      pausedRemainingMs: 10_000,
    };
    expect(getRemainingMs(timer, T0 + 2_500)).toBe(7_500);
    expect(getRemainingMs(timer, T0 + 20_000)).toBe(0);
    expect(getRemainingMs({ ...timer, endsAt: null, pausedRemainingMs: 4_000 }, T0)).toBe(4_000);
  });

  it('getSessionProgress counts done and skipped steps', () => {
    expect(getSessionProgress(at(0))).toEqual({ completedSteps: 0, totalSteps: N });
    const resting = reduce(at(2), { type: 'completeStep', now: T0 });
    expect(getSessionProgress(resting).completedSteps).toBe(1);
    expect(
      getSessionProgress(withMarks(5, { done: [2, 3], skipped: [0, 1, 6] })).completedSteps,
    ).toBe(5);
  });

  it('getSessionItems reports per-item status', () => {
    const s = withMarks(7, { done: [0, 2, 3, 6], skipped: [1, 9, 10, 11, 12] });
    const items = getSessionItems(s);
    expect(items.map((i) => i.firstStepIndex)).toEqual([0, 1, 2, 6, 9, 13, 19, 21]);
    expect(items.map((i) => i.status)).toEqual([
      'done',
      'skipped',
      'partial',
      'partial',
      'skipped',
      'pending',
      'pending',
      'pending',
    ]);
    expect(items.map((i) => i.isCurrent)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
      false,
    ]);
    const row1 = items[2];
    expect(row1).toMatchObject({ phase: 'workout', doneSteps: 2, totalSteps: 4 });
    expect(row1?.step.itemId).toBe('male-A-1');
    expect(items[6]).toMatchObject({ phase: 'stretch', totalSteps: 2 });
    // A partly done item whose remaining steps were skipped counts as skipped.
    const partlySkipped = getSessionItems(withMarks(6, { done: [2], skipped: [3, 4, 5] }));
    expect(partlySkipped[2]).toMatchObject({ status: 'skipped', doneSteps: 1 });
  });

  it('getSessionItems marks nothing current when done', () => {
    const done = reduce(withMarks(21, { done: allExcept(21) }), { type: 'completeStep', now: T0 });
    const items = getSessionItems(done);
    expect(items.every((i) => !i.isCurrent && i.status === 'done')).toBe(true);
  });
});

describe('rest → postponed right side', () => {
  it('does not auto-start a workout right side after a rest', () => {
    const rightIdx = plan.steps.findIndex((st) => st.phase === 'workout' && st.side === 'right');
    expect(rightIdx).toBeGreaterThan(0);
    const resting: SessionState = {
      ...createSessionState(plan, rightIdx),
      status: 'resting',
      timer: { kind: 'rest', durationMs: 1000, endsAt: T0 + 1000, pausedRemainingMs: 1000 },
    };
    expect(sessionReducer(resting, { type: 'timerElapsed', now: T0 + 1000 })).toMatchObject({
      status: 'ready',
      stepIndex: rightIdx,
      timer: null,
    });
    expect(sessionReducer(resting, { type: 'skipRest', now: T0 })).toMatchObject({ status: 'ready' });
  });
});
