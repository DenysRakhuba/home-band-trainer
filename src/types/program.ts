import type { EquipmentAlternatives } from './equipment';
import type { ExerciseId } from './exercise';
import type { LocalizedText } from './i18n';
import type { ProfileId } from './profile';

/** Workout variants; programs alternate A and B. */
export type WorkoutId = 'A' | 'B';

/** All workout ids, in display order. */
export const WORKOUT_IDS: readonly WorkoutId[] = ['A', 'B'] as const;

/** Type guard for values coming from the URL. */
export function isWorkoutId(value: unknown): value is WorkoutId {
  return value === 'A' || value === 'B';
}

/**
 * Progression phase.
 * - `early` — weeks 1–2: fewer sets, some easier variants.
 * - `regular` — week 3 onwards: full prescription.
 */
export type TrainingPhase = 'early' | 'regular';

/**
 * How much of an exercise to do in one set.
 * `perSide` means the amount applies to each side / leg / arm.
 */
export type Dose =
  | {
      kind: 'reps';
      /** Lower bound of the rep range (equals `max` for a fixed count). */
      min: number;
      /** Upper bound of the rep range. */
      max: number;
      /** Reps are per side / leg / arm. */
      perSide?: boolean;
    }
  | {
      kind: 'time';
      /** Shortest target duration, seconds. */
      minSec: number;
      /** Longest target duration, seconds (the timer counts this down). */
      maxSec: number;
      /** Duration is per side. */
      perSide?: boolean;
    };

/**
 * Overrides applied during the `early` training phase (weeks 1–2).
 * Example: band push-ups are done without a band in weeks 1–2.
 */
export interface EarlyPhaseOverride {
  /** Equipment to use instead during weeks 1–2. */
  equipment?: EquipmentAlternatives;
  /** Extra note shown during weeks 1–2. */
  notes?: LocalizedText;
}

/** One exercise as prescribed inside a workout. */
export interface ExerciseItem {
  kind: 'exercise';
  /** Stable id unique within the program, e.g. `"male-A-3"`. Used for test ids and deep links. */
  id: string;
  /** Library exercise. */
  exerciseId: ExerciseId;
  /** Working sets from week 3 on. */
  sets: number;
  /** Sets in weeks 1–2; when omitted, `min(sets, program.earlySetsCap)` is used. */
  setsEarly?: number;
  /** Reps or time per set. */
  dose: Dose;
  /** Equipment alternatives for this program. */
  equipment: EquipmentAlternatives;
  /** Rest after each set, seconds; overrides the program default. */
  restSec?: number;
  /** Execution notes: tempo, pauses, setup (e.g. "pause 1 s at the torso"). */
  notes?: LocalizedText;
  /** Weeks 1–2 changes. */
  early?: EarlyPhaseOverride;
}

/** One exercise inside a superset (no own set count — the superset owns it). */
export interface SupersetPart {
  /** Library exercise. */
  exerciseId: ExerciseId;
  /** Reps or time for this part, per round. */
  dose: Dose;
  /** Equipment alternatives. */
  equipment: EquipmentAlternatives;
  /** Execution notes. */
  notes?: LocalizedText;
}

/** Two or more exercises done back to back; rest only after the whole round. */
export interface SupersetItem {
  kind: 'superset';
  /** Stable id unique within the program, e.g. `"male-A-7"`. */
  id: string;
  /** Rounds from week 3 on. */
  sets: number;
  /** Rounds in weeks 1–2; when omitted, `min(sets, program.earlySetsCap)` is used. */
  setsEarly?: number;
  /** Exercises in round order. */
  parts: SupersetPart[];
  /** Rest after each round, seconds; overrides the program default. */
  restSec?: number;
  /** Notes for the whole superset. */
  notes?: LocalizedText;
}

/** A row in a workout table. */
export type WorkoutItem = ExerciseItem | SupersetItem;

/** One workout (A or B) of a program. */
export interface Workout {
  /** Workout id. */
  id: WorkoutId;
  /** Title, e.g. "Workout A". */
  title: LocalizedText;
  /** Rows, in order. */
  items: WorkoutItem[];
}

/** One step of a guided routine (warm-up or stretching). */
export interface GuidedStep {
  /** Library exercise. */
  exerciseId: ExerciseId;
  /** Reps or hold time. Timed per-side holds are run left then right. */
  dose: Dose;
  /** Equipment, when any is needed. */
  equipment?: EquipmentAlternatives;
  /** Extra notes (e.g. "breathe evenly, no bouncing"). */
  notes?: LocalizedText;
}

/** A warm-up or cool-down routine: an ordered list of guided steps. */
export interface GuidedRoutine {
  /** Title, e.g. "Warm-up" or "Stretching". */
  title: LocalizedText;
  /** Approximate duration in minutes. */
  durationMin: number;
  /** General notes shown before the routine starts. */
  notes?: LocalizedText;
  /** Steps in order. */
  steps: GuidedStep[];
}

/** Default rest durations of a program, in seconds. */
export interface RestSettings {
  /** Rest between sets. */
  betweenSetsSec: number;
  /** Rest between sets of leg-dominant exercises (`Exercise.isLegDominant`). */
  legsBetweenSetsSec: number;
  /** Rest after the last set of a row, before the next row. */
  betweenItemsSec: number;
}

/** A complete training program for one profile. */
export interface Program {
  /** Profile this program belongs to. */
  profile: ProfileId;
  /** Program title. */
  title: LocalizedText;
  /** Where/how to train (e.g. "Balcony, band anchored to the column"). */
  setting: LocalizedText;
  /** Approximate session length in minutes. */
  durationMin: number;
  /** Default rest durations. */
  rest: RestSettings;
  /** Maximum sets per row in weeks 1–2 unless a row sets `setsEarly`. */
  earlySetsCap: number;
  /** Warm-up routine before each workout. */
  warmUp: GuidedRoutine;
  /** Cool-down / stretching routine after each workout. */
  coolDown: GuidedRoutine;
  /** Workouts by id. */
  workouts: Record<WorkoutId, Workout>;
  /** General rules: progression, safety. */
  notes: LocalizedText[];
}
