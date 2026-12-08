import type { ExerciseId } from '@/types';
import type { FigureAnimation } from '../types';
import { CORE_ANIMATIONS, type CoreId } from './core';
import { MOBILITY_STRETCH_ANIMATIONS, type MobilityStretchId } from './mobility-stretch';
import { STRENGTH_LOWER_ANIMATIONS, type StrengthLowerId } from './strength-lower';
import { STRENGTH_UPPER_ANIMATIONS, type StrengthUpperId } from './strength-upper';
import { WARMUP_ANIMATIONS, type WarmupId } from './warmup';

/** Every group id must be a real exercise id (compile-time check). */
type AssertExerciseIds<T extends ExerciseId> = T;
/** Union of all ids that have an animation; must equal `ExerciseId`. */
export type AnimatedId = AssertExerciseIds<
  WarmupId | StrengthLowerId | StrengthUpperId | CoreId | MobilityStretchId
>;

/**
 * The demo animation of every exercise. The `Record<ExerciseId, …>` type makes a missing
 * exercise a compile error.
 */
export const ANIMATIONS: Readonly<Record<ExerciseId, FigureAnimation>> = {
  ...WARMUP_ANIMATIONS,
  ...STRENGTH_LOWER_ANIMATIONS,
  ...STRENGTH_UPPER_ANIMATIONS,
  ...CORE_ANIMATIONS,
  ...MOBILITY_STRETCH_ANIMATIONS,
};
