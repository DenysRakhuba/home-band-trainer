import type { BandLevel, Dose, EquipmentOption, Exercise, ExerciseId } from '@/types';

/**
 * Internal building blocks for the data files (doses, equipment, exercise groups).
 * Not part of the public `@/data` API.
 */

/** Rep-based dose; `max` defaults to `min` for a fixed count. */
export function reps(min: number, max: number = min, perSide = false): Dose {
  return perSide ? { kind: 'reps', min, max, perSide: true } : { kind: 'reps', min, max };
}

/** Rep-based dose applied to each side / leg / arm. */
export function repsPerSide(min: number, max: number = min): Dose {
  return reps(min, max, true);
}

/** Timed dose in seconds; `maxSec` defaults to `minSec` for a fixed hold. */
export function hold(minSec: number, maxSec: number = minSec, perSide = false): Dose {
  return perSide
    ? { kind: 'time', minSec, maxSec, perSide: true }
    : { kind: 'time', minSec, maxSec };
}

/** Timed dose in seconds applied to each side. */
export function holdPerSide(minSec: number, maxSec: number = minSec): Dose {
  return hold(minSec, maxSec, true);
}

/** One band chosen from the listed levels (e.g. `band(3, 4)` = "band 3–4"). */
export function band(...levels: BandLevel[]): EquipmentOption {
  return { kind: 'band', levels };
}

/** Several bands stacked together (e.g. `bandsTogether(4, 2)` = "bands 4 + 2"). */
export function bandsTogether(...levels: BandLevel[]): EquipmentOption {
  return { kind: 'band', levels, combined: true };
}

/** The 7 kg barbell bar used in the female program. */
export const BAR_7KG: EquipmentOption = { kind: 'bar', weightKg: 7 };

/** Body weight only. */
export const BODYWEIGHT: EquipmentOption = { kind: 'bodyweight' };

/** Exercise mat (floor exercises). */
export const MAT: EquipmentOption = { kind: 'mat' };

/** A chair. */
export const CHAIR: EquipmentOption = { kind: 'chair' };

/** Sofa or table used as an incline support. */
export const BENCH: EquipmentOption = { kind: 'bench' };

/** Door anchor in the upper part of a closed door. */
export const DOOR_ANCHOR: EquipmentOption = { kind: 'doorAnchor' };

/**
 * Balcony column (wrapped with a protective sleeve) used as a band anchor.
 * Not used by the current (indoor, winter) programs; kept for a possible return to the balcony.
 */
export const COLUMN: EquipmentOption = { kind: 'column' };

/** Exercise fields written by hand; `id` and `media` are filled in by {@link defineExercises}. */
export type ExerciseDefinition = Omit<Exercise, 'id' | 'media'> & Partial<Pick<Exercise, 'media'>>;

/**
 * Turns a map of definitions into library exercises, taking each `id` from its key
 * (so ids can never drift from keys) and defaulting `media` to the figure animation.
 */
export function defineExercises<K extends ExerciseId>(
  definitions: Record<K, ExerciseDefinition>,
): Record<K, Exercise> {
  const result = {} as Record<K, Exercise>;
  for (const id of Object.keys(definitions) as K[]) {
    const definition = definitions[id];
    result[id] = { id, media: { kind: 'figure' }, ...definition };
  }
  return result;
}
