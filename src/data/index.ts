import type { Exercise, ExerciseId, Program, ProfileId, Workout, WorkoutId } from '@/types';
import { EXERCISES } from './exercises';
import { PROGRAMS } from './programs';

/**
 * Public data API. UI and session code import ONLY from `@/data`,
 * never from the individual data files.
 */
export { BANDS } from './bands';
export { EXERCISES } from './exercises';
export { PROGRAMS } from './programs';

/** Look up a library exercise by id. */
export function getExercise(id: ExerciseId): Exercise {
  return EXERCISES[id];
}

/** Program of a profile. */
export function getProgram(profile: ProfileId): Program {
  return PROGRAMS[profile];
}

/** One workout of a profile's program. */
export function getWorkout(profile: ProfileId, workoutId: WorkoutId): Workout {
  return PROGRAMS[profile].workouts[workoutId];
}
