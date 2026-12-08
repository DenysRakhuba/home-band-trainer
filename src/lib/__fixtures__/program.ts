import type { Exercise, ExerciseId, Program } from '@/types';

/** Deterministic exercise used by UI tests instead of the real library. */
export function fixtureExercise(id: ExerciseId): Exercise {
  return {
    id,
    name: { en: `EN ${id}`, uk: `UK ${id}` },
    category: 'strength',
    isLegDominant: false,
    cues: [
      { en: `Cue one of ${id}`, uk: `Підказка 1 ${id}` },
      { en: `Cue two of ${id}`, uk: `Підказка 2 ${id}` },
    ],
    defaultEquipment: [[{ kind: 'bodyweight' }]],
    media: { kind: 'figure' },
  };
}

/** Small program covering plain rows, early overrides and a superset. */
export const fixtureProgram: Program = {
  profile: 'male',
  title: { en: 'Fixture program', uk: 'Тестова програма' },
  setting: { en: 'Balcony', uk: 'Балкон' },
  durationMin: 50,
  rest: { betweenSetsSec: 60, legsBetweenSetsSec: 90, betweenItemsSec: 90 },
  earlySetsCap: 2,
  warmUp: {
    title: { en: 'Warm-up', uk: 'Розминка' },
    durationMin: 8,
    steps: [
      { exerciseId: 'jog-in-place', dose: { kind: 'time', minSec: 60, maxSec: 60 } },
      { exerciseId: 'band-pull-apart', dose: { kind: 'reps', min: 15, max: 15 }, equipment: [[{ kind: 'band', levels: [1] }]] },
    ],
  },
  coolDown: {
    title: { en: 'Stretching', uk: 'Розтяжка' },
    durationMin: 5,
    steps: [{ exerciseId: 'childs-pose', dose: { kind: 'time', minSec: 30, maxSec: 45 } }],
  },
  workouts: {
    A: {
      id: 'A',
      title: { en: 'Workout A', uk: 'Тренування A' },
      items: [
        {
          kind: 'exercise',
          id: 'fx-A-1',
          exerciseId: 'band-squat',
          sets: 4,
          dose: { kind: 'reps', min: 10, max: 15 },
          equipment: [[{ kind: 'band', levels: [4, 2], combined: true }]],
          notes: { en: 'Pause at the bottom', uk: 'Пауза внизу' },
        },
        {
          kind: 'exercise',
          id: 'fx-A-2',
          exerciseId: 'band-push-up',
          sets: 3,
          setsEarly: 3,
          dose: { kind: 'reps', min: 8, max: 12 },
          equipment: [[{ kind: 'band', levels: [3] }, { kind: 'mat' }]],
          early: {
            equipment: [[{ kind: 'bodyweight' }, { kind: 'mat' }]],
            notes: { en: 'No band in weeks 1–2', uk: 'Без стрічки 1–2 тижні' },
          },
        },
        {
          kind: 'superset',
          id: 'fx-A-3',
          sets: 3,
          parts: [
            { exerciseId: 'band-biceps-curl', dose: { kind: 'reps', min: 12, max: 12 }, equipment: [[{ kind: 'band', levels: [2] }]] },
            {
              exerciseId: 'plank',
              dose: { kind: 'time', minSec: 40, maxSec: 60 },
              equipment: [[{ kind: 'mat' }]],
            },
          ],
        },
      ],
    },
    B: { id: 'B', title: { en: 'Workout B', uk: 'Тренування B' }, items: [] },
  },
  notes: [{ en: 'Stop if it hurts', uk: 'Зупиніться, якщо болить' }],
};
