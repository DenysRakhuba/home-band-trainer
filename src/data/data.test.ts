import {
  BAND_LEVELS,
  EXERCISE_IDS,
  PROFILE_IDS,
  WORKOUT_IDS,
  isExerciseId,
  type Dose,
  type EquipmentAlternatives,
  type GuidedRoutine,
  type LocalizedText,
  type Program,
} from '@/types';
import { EXERCISES, PROGRAMS } from '@/data';
import { STRETCHING_ROUTINE } from './stretching';

function expectText(text: LocalizedText | undefined, where: string): void {
  if (text === undefined) return;
  expect(text.en.trim(), `${where} (en)`).not.toBe('');
  expect(text.uk.trim(), `${where} (uk)`).not.toBe('');
}

function expectDose(dose: Dose, where: string): void {
  const [min, max] = dose.kind === 'reps' ? [dose.min, dose.max] : [dose.minSec, dose.maxSec];
  expect(Number.isInteger(min) && Number.isInteger(max), `${where}: integer dose`).toBe(true);
  expect(min, `${where}: positive dose`).toBeGreaterThan(0);
  expect(min, `${where}: min <= max`).toBeLessThanOrEqual(max);
}

function expectEquipment(alternatives: EquipmentAlternatives | undefined, where: string): void {
  if (alternatives === undefined) return;
  expect(alternatives.length, `${where}: at least one setup`).toBeGreaterThan(0);
  for (const setup of alternatives) {
    expect(setup.length, `${where}: empty setup`).toBeGreaterThan(0);
    for (const option of setup) {
      if (option.kind === 'band') {
        expect(option.levels.length, `${where}: band levels`).toBeGreaterThan(0);
        for (const level of option.levels)
          expect(BAND_LEVELS, `${where}: band level`).toContain(level);
      }
      if (option.kind === 'bar') expect(option.weightKg, `${where}: bar weight`).toBeGreaterThan(0);
    }
  }
}

function expectRoutine(routine: GuidedRoutine, where: string): void {
  expectText(routine.title, `${where} title`);
  expectText(routine.notes, `${where} notes`);
  expect(routine.durationMin).toBeGreaterThan(0);
  expect(routine.steps.length, `${where}: steps`).toBeGreaterThan(0);
  routine.steps.forEach((step, i) => {
    const at = `${where} step ${i + 1}`;
    expect(isExerciseId(step.exerciseId), `${at}: exercise id`).toBe(true);
    expectDose(step.dose, at);
    expectEquipment(step.equipment, at);
    expectText(step.notes, `${at} notes`);
  });
}

describe('exercise library', () => {
  it('has an exercise for every EXERCISE_ID, keyed by its own id', () => {
    for (const id of EXERCISE_IDS) {
      expect(EXERCISES[id], id).toBeDefined();
      expect(EXERCISES[id].id).toBe(id);
    }
    expect(Object.keys(EXERCISES).sort()).toEqual([...EXERCISE_IDS].sort());
  });

  it.each(EXERCISE_IDS)('%s has names, 2–4 cues and valid equipment', (id) => {
    const exercise = EXERCISES[id];
    expectText(exercise.name, `${id} name`);
    expect(exercise.cues.length).toBeGreaterThanOrEqual(2);
    expect(exercise.cues.length).toBeLessThanOrEqual(4);
    exercise.cues.forEach((cue, i) => expectText(cue, `${id} cue ${i + 1}`));
    expectEquipment(exercise.defaultEquipment, id);
  });
});

describe('stretching routine', () => {
  it('is complete and valid', () => {
    expectRoutine(STRETCHING_ROUTINE, 'stretching');
    expect(STRETCHING_ROUTINE.steps).toHaveLength(8);
  });
});

describe.each(PROFILE_IDS)('%s program', (profile) => {
  const program: Program = PROGRAMS[profile];

  it('belongs to its profile and has valid settings', () => {
    expect(program.profile).toBe(profile);
    expectText(program.title, 'title');
    expectText(program.setting, 'setting');
    expect(program.durationMin).toBeGreaterThan(0);
    expect(program.earlySetsCap).toBeGreaterThan(0);
    expect(program.rest.betweenSetsSec).toBeGreaterThan(0);
    expect(program.rest.legsBetweenSetsSec).toBeGreaterThan(0);
    expect(program.rest.betweenItemsSec).toBeGreaterThan(0);
    expect(program.notes.length).toBeGreaterThan(0);
    program.notes.forEach((note, i) => expectText(note, `note ${i + 1}`));
  });

  it('has valid warm-up and cool-down routines', () => {
    expectRoutine(program.warmUp, 'warm-up');
    expectRoutine(program.coolDown, 'cool-down');
  });

  it('has unique, well-formed item ids', () => {
    const ids = WORKOUT_IDS.flatMap((w) => program.workouts[w].items.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const workoutId of WORKOUT_IDS) {
      program.workouts[workoutId].items.forEach((item, i) => {
        expect(item.id).toMatch(/^(male|female)-[AB]-\d+$/);
        expect(item.id).toBe(`${profile}-${workoutId}-${i + 1}`);
      });
    }
  });

  it.each(WORKOUT_IDS)('workout %s has valid items', (workoutId) => {
    const workout = program.workouts[workoutId];
    expect(workout.id).toBe(workoutId);
    expectText(workout.title, 'workout title');
    expect(workout.items.length).toBeGreaterThan(0);
    for (const item of workout.items) {
      expect(item.sets, `${item.id}: sets`).toBeGreaterThan(0);
      if (item.setsEarly !== undefined) {
        expect(item.setsEarly, `${item.id}: setsEarly`).toBeGreaterThan(0);
        expect(item.setsEarly, `${item.id}: setsEarly <= sets`).toBeLessThanOrEqual(item.sets);
      }
      expectText(item.notes, `${item.id} notes`);
      if (item.kind === 'exercise') {
        expect(isExerciseId(item.exerciseId), `${item.id}: exercise id`).toBe(true);
        expectDose(item.dose, item.id);
        expectEquipment(item.equipment, item.id);
        expectEquipment(item.early?.equipment, `${item.id} early`);
        expectText(item.early?.notes, `${item.id} early notes`);
      } else {
        expect(item.parts.length, `${item.id}: superset parts`).toBeGreaterThanOrEqual(2);
        item.parts.forEach((part, i) => {
          const at = `${item.id} part ${i + 1}`;
          expect(isExerciseId(part.exerciseId), `${at}: exercise id`).toBe(true);
          expectDose(part.dose, at);
          expectEquipment(part.equipment, at);
          expectText(part.notes, `${at} notes`);
        });
      }
    }
  });
});

describe('program specifics', () => {
  it('male cool-down reuses the stretching routine steps', () => {
    for (const step of PROGRAMS.male.coolDown.steps) {
      expect(STRETCHING_ROUTINE.steps).toContain(step);
    }
    expect(PROGRAMS.male.coolDown.steps.map((s) => s.exerciseId)).toEqual([
      'hip-flexor-stretch',
      'hamstring-band-stretch',
      'figure-four-stretch',
      'chest-doorway-stretch',
    ]);
  });

  it('female cool-down is the full stretching routine', () => {
    expect(PROGRAMS.female.coolDown).toBe(STRETCHING_ROUTINE);
  });

  it('workouts have the documented number of rows', () => {
    expect(PROGRAMS.male.workouts.A.items).toHaveLength(8);
    expect(PROGRAMS.male.workouts.B.items).toHaveLength(8);
    expect(PROGRAMS.female.workouts.A.items).toHaveLength(7);
    expect(PROGRAMS.female.workouts.B.items).toHaveLength(7);
  });

  it('male workouts use the revised exercises', () => {
    expect(
      PROGRAMS.male.workouts.A.items.map((item) =>
        item.kind === 'exercise' ? item.exerciseId : 'superset',
      ),
    ).toEqual([
      'band-squat',
      'band-push-up',
      'band-bent-over-row',
      'band-single-leg-rdl',
      'band-overhead-press',
      'face-pull',
      'superset',
      'plank',
    ]);
    expect(
      PROGRAMS.male.workouts.B.items.map((item) =>
        item.kind === 'exercise' ? item.exerciseId : 'superset',
      ),
    ).toEqual([
      'bulgarian-split-squat',
      'band-pulldown',
      'band-floor-press',
      'band-deadlift',
      'band-one-arm-row',
      'band-lateral-raise',
      'kneeling-band-crunch',
      'side-plank',
    ]);
  });

  it('male program is indoor-only: no workout item uses the balcony column', () => {
    for (const workoutId of WORKOUT_IDS) {
      for (const item of PROGRAMS.male.workouts[workoutId].items) {
        const alternatives: EquipmentAlternatives[] =
          item.kind === 'exercise'
            ? [item.equipment ?? [], item.early?.equipment ?? []]
            : item.parts.map((part) => part.equipment ?? []);
        for (const setup of alternatives.flat()) {
          expect(
            setup.some((option) => option.kind === 'column'),
            `${item.id}: column`,
          ).toBe(false);
        }
      }
    }
  });
});
