import type { ExerciseId } from '@/types';
import { buildSessionPlan, findStepIndexForItem, getPhaseRange } from './plan';
import { FIXTURE_LEG_DOMINANT, FIXTURE_PROGRAM, FULL_OPTIONS, WORKOUT_ONLY } from './testFixtures';

vi.mock('@/data', async () => {
  const { FIXTURE_LEG_DOMINANT: legs } = await import('./testFixtures');
  return {
    getExercise: (id: ExerciseId) => ({ id, isLegDominant: legs.includes(id) }),
  };
});

const regular = () => buildSessionPlan(FIXTURE_PROGRAM, 'A', WORKOUT_ONLY);
const early = () =>
  buildSessionPlan(FIXTURE_PROGRAM, 'A', { ...WORKOUT_ONLY, trainingPhase: 'early' });
const stepsOf = (plan: ReturnType<typeof regular>, itemId: string) =>
  plan.steps.filter((s) => s.itemId === itemId);

describe('buildSessionPlan', () => {
  it('fills plan metadata', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    expect(plan.profile).toBe('male');
    expect(plan.workoutId).toBe('A');
    expect(plan.options).toEqual(FULL_OPTIONS);
    expect(FIXTURE_LEG_DOMINANT).toContain('band-squat');
  });

  it('orders phases warm-up → workout → stretch', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    const phases = plan.steps.map((s) => s.phase);
    const firstWorkout = phases.indexOf('workout');
    const firstStretch = phases.indexOf('stretch');
    expect(phases[0]).toBe('warmup');
    expect(phases.lastIndexOf('warmup')).toBeLessThan(firstWorkout);
    expect(phases.lastIndexOf('workout')).toBeLessThan(firstStretch);
  });

  it('omits warm-up and stretching when disabled', () => {
    const plan = regular();
    expect(plan.steps.every((s) => s.phase === 'workout')).toBe(true);
    const warmOnly = buildSessionPlan(FIXTURE_PROGRAM, 'A', {
      ...WORKOUT_ONLY,
      includeWarmUp: true,
    });
    expect(warmOnly.steps.some((s) => s.phase === 'warmup')).toBe(true);
    expect(warmOnly.steps.some((s) => s.phase === 'stretch')).toBe(false);
  });

  it('uses full set counts in the regular phase', () => {
    const plan = regular();
    expect(stepsOf(plan, 'male-A-1')).toHaveLength(4);
    expect(stepsOf(plan, 'male-A-2')).toHaveLength(3);
    expect(stepsOf(plan, 'male-A-1').map((s) => s.setNumber)).toEqual([1, 2, 3, 4]);
    expect(stepsOf(plan, 'male-A-1').every((s) => s.setCount === 4)).toBe(true);
  });

  it('caps sets in the early phase unless setsEarly is given', () => {
    const plan = early();
    expect(stepsOf(plan, 'male-A-1')).toHaveLength(2); // min(4, cap 2)
    expect(stepsOf(plan, 'male-A-1')[0]?.setCount).toBe(2);
    expect(stepsOf(plan, 'male-A-2')).toHaveLength(3); // setsEarly 3
  });

  it('applies early equipment and merges notes only in the early phase', () => {
    const e = stepsOf(early(), 'male-A-1')[0];
    expect(e?.equipment).toEqual([[{ kind: 'bodyweight' }]]);
    expect(e?.notes).toEqual({
      en: 'Slow down · No band yet',
      uk: 'uk:Slow down · uk:No band yet',
    });
    const r = stepsOf(regular(), 'male-A-1')[0];
    expect(r?.equipment).toEqual([[{ kind: 'band', levels: [4] }]]);
    expect(r?.notes).toEqual({ en: 'Slow down', uk: 'uk:Slow down' });
  });

  it('expands supersets into rounds × parts', () => {
    const steps = stepsOf(regular(), 'male-A-4');
    expect(steps).toHaveLength(6);
    expect(steps.map((s) => [s.setNumber, s.partIndex, s.partCount])).toEqual([
      [1, 0, 2],
      [1, 1, 2],
      [2, 0, 2],
      [2, 1, 2],
      [3, 0, 2],
      [3, 1, 2],
    ]);
    expect(steps.map((s) => s.exerciseId)).toEqual([
      'face-pull',
      'band-biceps-curl',
      'face-pull',
      'band-biceps-curl',
      'face-pull',
      'band-biceps-curl',
    ]);
    expect(steps[1]?.notes?.en).toBe('Back to back · Elbows still');
    expect(stepsOf(early(), 'male-A-4')).toHaveLength(4);
  });

  it('splits timed per-side doses into left and right steps', () => {
    const steps = stepsOf(regular(), 'male-A-3');
    expect(steps.map((s) => [s.setNumber, s.side])).toEqual([
      [1, 'left'],
      [1, 'right'],
      [2, 'left'],
      [2, 'right'],
    ]);
    expect(steps.every((s) => s.dose.kind === 'time' && s.dose.perSide === false)).toBe(true);
  });

  it('keeps rep-based per-side doses as one step', () => {
    const steps = stepsOf(regular(), 'male-A-2');
    expect(steps.every((s) => s.side === undefined)).toBe(true);
    expect(steps[0]?.dose).toEqual({ kind: 'reps', min: 10, max: 15, perSide: true });
  });

  it('applies rest rules', () => {
    const plan = regular();
    // Leg-dominant between sets, then between items.
    expect(stepsOf(plan, 'male-A-1').map((s) => s.restAfterSec)).toEqual([90, 90, 90, 120]);
    // Explicit restSec.
    expect(stepsOf(plan, 'male-A-2').map((s) => s.restAfterSec)).toEqual([75, 75, 120]);
    // Split sides: no rest between left and right.
    expect(stepsOf(plan, 'male-A-3').map((s) => s.restAfterSec)).toEqual([null, 60, null, 120]);
    // Superset: rest after the round; the plan-order last row keeps its between-rows
    // rest (a postponed row may follow; the reducer drops it across a phase change).
    expect(stepsOf(plan, 'male-A-4').map((s) => s.restAfterSec)).toEqual([
      null,
      60,
      null,
      60,
      null,
      120,
    ]);
  });

  it('uses leg rest for supersets with a leg-dominant part', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'B', WORKOUT_ONLY);
    expect(plan.steps.map((s) => s.restAfterSec)).toEqual([null, 90, null, 120]);
  });

  it('builds guided steps without rest, auto-advancing timed ones', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    const warm = plan.steps.filter((s) => s.phase === 'warmup');
    const stretch = plan.steps.filter((s) => s.phase === 'stretch');
    expect(warm.map((s) => s.autoAdvance)).toEqual([true, false]);
    expect(stretch.map((s) => [s.exerciseId, s.side, s.itemIndex, s.itemCount])).toEqual([
      ['hip-flexor-stretch', 'left', 0, 2],
      ['hip-flexor-stretch', 'right', 0, 2],
      ['childs-pose', undefined, 1, 2],
    ]);
    expect([...warm, ...stretch].every((s) => s.restAfterSec === null)).toBe(true);
    expect(stretch.every((s) => s.autoAdvance)).toBe(true);
    expect(stretch[0]?.notes?.en).toBe('No bouncing');
    expect(warm[0]?.equipment).toEqual([]);
    expect(warm[0]?.itemId).toBeUndefined();
    // The last workout step keeps its between-rows rest even though stretching follows.
    const lastWorkout = plan.steps.filter((s) => s.phase === 'workout').at(-1);
    expect(lastWorkout?.restAfterSec).toBe(FIXTURE_PROGRAM.rest.betweenItemsSec);
  });

  it('auto-advances only the right side of split workout steps', () => {
    const plan = regular();
    expect(plan.steps.filter((s) => s.autoAdvance).map((s) => s.key)).toEqual([
      'workout:male-A-3:s1:right',
      'workout:male-A-3:s2:right',
    ]);
    expect(stepsOf(plan, 'male-A-3').map((s) => s.autoAdvance)).toEqual([false, true, false, true]);
  });

  it('sets per-phase item indexes and unique keys', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    const keys = plan.steps.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toContain('workout:male-A-3:s2:right');
    expect(keys).toContain('workout:male-A-4:s2:p1');
    expect(keys).toContain('stretch:0:left');
    const workout = plan.steps.filter((s) => s.phase === 'workout');
    expect(workout.every((s) => s.itemCount === 4)).toBe(true);
    expect(stepsOf(plan, 'male-A-3').every((s) => s.itemIndex === 2)).toBe(true);
  });
});

describe('plan helpers', () => {
  it('findStepIndexForItem returns the first step of a row', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    const idx = findStepIndexForItem(plan, 'male-A-2');
    expect(plan.steps[idx]?.itemId).toBe('male-A-2');
    expect(plan.steps[idx - 1]?.itemId).toBe('male-A-1');
    expect(findStepIndexForItem(plan, 'nope')).toBe(-1);
  });

  it('getPhaseRange returns half-open ranges', () => {
    const plan = buildSessionPlan(FIXTURE_PROGRAM, 'A', FULL_OPTIONS);
    expect(getPhaseRange(plan, 'warmup')).toEqual({ start: 0, end: 2 });
    const workout = getPhaseRange(plan, 'workout');
    expect(workout).toEqual({ start: 2, end: 2 + 4 + 3 + 4 + 6 });
    expect(getPhaseRange(plan, 'stretch')).toEqual({ start: workout?.end, end: plan.steps.length });
    expect(getPhaseRange(regular(), 'warmup')).toBeNull();
  });
});
