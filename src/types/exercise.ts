import type { EquipmentAlternatives } from './equipment';
import type { LocalizedText } from './i18n';

/**
 * Canonical list of every exercise used anywhere in the app
 * (warm-ups, workouts, cool-downs). Both the data library and the
 * figure animations are keyed by these ids, so adding an exercise
 * starts here.
 */
export const EXERCISE_IDS = [
  // Warm-up / general
  'jog-in-place',
  'band-pull-apart',
  'bodyweight-squat',
  'reverse-lunge',
  'hip-hinge',
  'push-up',
  // Male — workout A
  'band-squat',
  'band-push-up',
  'band-bent-over-row',
  'band-single-leg-rdl',
  'band-overhead-press',
  'face-pull',
  'band-biceps-curl',
  'band-overhead-triceps-extension',
  'plank',
  // Male — workout B
  'bulgarian-split-squat',
  'band-pulldown',
  'band-floor-press',
  'band-deadlift',
  'band-one-arm-row',
  'band-lateral-raise',
  'kneeling-band-crunch',
  'side-plank',
  // Female — mobility
  'cat-cow',
  'open-book',
  'hip-circles',
  'glute-bridge',
  // Female — workout A
  'bar-squat',
  'bar-romanian-deadlift',
  'seated-band-row',
  'bird-dog',
  'bar-glute-bridge',
  'dead-bug',
  // Female — workout B
  'bar-bent-over-row',
  'prone-y-t-raise',
  'clamshell',
  'side-lying-leg-raise',
  'incline-push-up',
  'knee-side-plank',
  // Stretching
  'childs-pose',
  'hip-flexor-stretch',
  'hamstring-band-stretch',
  'figure-four-stretch',
  'supine-twist',
  'chest-doorway-stretch',
] as const;

/** Id of an exercise in the library, e.g. `"face-pull"`. */
export type ExerciseId = (typeof EXERCISE_IDS)[number];

/** Type guard for ids coming from the URL or untyped data. */
export function isExerciseId(value: unknown): value is ExerciseId {
  return typeof value === 'string' && (EXERCISE_IDS as readonly string[]).includes(value);
}

/**
 * Broad purpose of an exercise; drives icons and default timer behaviour.
 * - `cardio` — pulse raiser (jog, jumps).
 * - `strength` — loaded or bodyweight strength work.
 * - `core` — anti-extension / anti-rotation / stability work.
 * - `mobility` — dynamic joint mobility.
 * - `stretch` — static hold.
 */
export type ExerciseCategory = 'cardio' | 'strength' | 'core' | 'mobility' | 'stretch';

/**
 * How the exercise is demonstrated.
 * - `figure` — the in-app SVG stick-figure animation for this exercise id.
 * - `video` — a looping muted video (future: own recordings), path relative to `public/`.
 */
export type ExerciseMedia =
  | { kind: 'figure' }
  | { kind: 'video'; /** Path relative to the app base, e.g. `media/face-pull.mp4`. */ src: string };

/** An exercise in the library — what it is and how to do it, independent of any program. */
export interface Exercise {
  /** Unique id, also the key of its figure animation. */
  id: ExerciseId;
  /** Display name. */
  name: LocalizedText;
  /** Broad purpose. */
  category: ExerciseCategory;
  /** True for leg-dominant moves (longer rest for the male program). */
  isLegDominant: boolean;
  /** Short technique cues, shown in the exercise details, in order. */
  cues: LocalizedText[];
  /** Typical equipment when no program overrides it. */
  defaultEquipment: EquipmentAlternatives;
  /** Demonstration media. */
  media: ExerciseMedia;
}
