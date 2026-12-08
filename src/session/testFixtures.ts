import type { ExerciseId, LocalizedText, Program, SessionOptions } from '@/types';

/** Shorthand localized text for fixtures. */
function t(en: string): LocalizedText {
  return { en, uk: `uk:${en}` };
}

/** Leg-dominant exercises in the fixture world (used by the `@/data` mock). */
export const FIXTURE_LEG_DOMINANT: readonly ExerciseId[] = ['band-squat', 'bulgarian-split-squat'];

/**
 * Small program covering every plan-building case:
 * - A-1 leg exercise (leg rest), early equipment/notes override
 * - A-2 exercise with `setsEarly` and explicit `restSec`
 * - A-3 timed per-side exercise (split)
 * - A-4 superset of two parts
 */
export const FIXTURE_PROGRAM: Program = {
  profile: 'male',
  title: t('Fixture'),
  setting: t('Home'),
  durationMin: 45,
  rest: { betweenSetsSec: 60, legsBetweenSetsSec: 90, betweenItemsSec: 120 },
  earlySetsCap: 2,
  warmUp: {
    title: t('Warm-up'),
    durationMin: 5,
    steps: [
      { exerciseId: 'jog-in-place', dose: { kind: 'time', minSec: 60, maxSec: 60 } },
      { exerciseId: 'band-pull-apart', dose: { kind: 'reps', min: 15, max: 15 } },
    ],
  },
  coolDown: {
    title: t('Stretching'),
    durationMin: 5,
    steps: [
      {
        exerciseId: 'hip-flexor-stretch',
        dose: { kind: 'time', minSec: 30, maxSec: 30, perSide: true },
        notes: t('No bouncing'),
      },
      { exerciseId: 'childs-pose', dose: { kind: 'time', minSec: 45, maxSec: 45 } },
    ],
  },
  workouts: {
    A: {
      id: 'A',
      title: t('Workout A'),
      items: [
        {
          kind: 'exercise',
          id: 'male-A-1',
          exerciseId: 'band-squat',
          sets: 4,
          dose: { kind: 'reps', min: 8, max: 12 },
          equipment: [[{ kind: 'band', levels: [4] }]],
          notes: t('Slow down'),
          early: { equipment: [[{ kind: 'bodyweight' }]], notes: t('No band yet') },
        },
        {
          kind: 'exercise',
          id: 'male-A-2',
          exerciseId: 'band-push-up',
          sets: 3,
          setsEarly: 3,
          restSec: 75,
          dose: { kind: 'reps', min: 10, max: 15, perSide: true },
          equipment: [[{ kind: 'band', levels: [2] }]],
        },
        {
          kind: 'exercise',
          id: 'male-A-3',
          exerciseId: 'side-plank',
          sets: 2,
          dose: { kind: 'time', minSec: 20, maxSec: 30, perSide: true },
          equipment: [[{ kind: 'mat' }]],
        },
        {
          kind: 'superset',
          id: 'male-A-4',
          sets: 3,
          notes: t('Back to back'),
          parts: [
            {
              exerciseId: 'face-pull',
              dose: { kind: 'reps', min: 12, max: 15 },
              equipment: [[{ kind: 'band', levels: [2] }]],
            },
            {
              exerciseId: 'band-biceps-curl',
              dose: { kind: 'reps', min: 10, max: 12 },
              equipment: [[{ kind: 'band', levels: [3] }]],
              notes: t('Elbows still'),
            },
          ],
        },
      ],
    },
    B: {
      id: 'B',
      title: t('Workout B'),
      items: [
        {
          kind: 'superset',
          id: 'male-B-1',
          sets: 2,
          parts: [
            {
              exerciseId: 'bulgarian-split-squat',
              dose: { kind: 'reps', min: 8, max: 8, perSide: true },
              equipment: [[{ kind: 'chair' }]],
            },
            {
              exerciseId: 'band-pulldown',
              dose: { kind: 'reps', min: 10, max: 10 },
              equipment: [[{ kind: 'doorAnchor' }]],
            },
          ],
        },
      ],
    },
  },
  notes: [],
};

/** Options with every phase on, regular training phase. */
export const FULL_OPTIONS: SessionOptions = {
  includeWarmUp: true,
  includeCoolDown: true,
  trainingPhase: 'regular',
};

/** Options with only the workout phase, regular training phase. */
export const WORKOUT_ONLY: SessionOptions = {
  includeWarmUp: false,
  includeCoolDown: false,
  trainingPhase: 'regular',
};
