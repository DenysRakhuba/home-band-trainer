import type { Exercise, ExerciseId } from '@/types';
import { FEMALE_EXERCISES } from './female';
import { GENERAL_EXERCISES } from './general';
import { MALE_EXERCISES } from './male';
import { STRETCH_EXERCISES } from './stretches';

/**
 * The full exercise library, keyed by id. The type annotation makes the
 * compiler fail if any id in `EXERCISE_IDS` is missing.
 */
export const EXERCISES: Readonly<Record<ExerciseId, Exercise>> = {
  ...GENERAL_EXERCISES,
  ...MALE_EXERCISES,
  ...FEMALE_EXERCISES,
  ...STRETCH_EXERCISES,
};
