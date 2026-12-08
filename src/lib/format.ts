import type {
  Dose,
  EquipmentAlternatives,
  EquipmentOption,
  ExerciseItem,
  Locale,
  LocalizedText,
  Program,
  TrainingPhase,
  Workout,
  WorkoutItem,
} from '@/types';

/** Pick the text for `locale`, falling back to English when a translation is empty. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.en;
}

/** The other supported locale (`en` ↔ `uk`). */
export function otherLocale(locale: Locale): Locale {
  return locale === 'en' ? 'uk' : 'en';
}

function range(min: number, max: number): string {
  return min === max ? `${min}` : `${min}–${max}`;
}

/**
 * Human-readable dose.
 * @example formatDose({kind:'reps',min:10,max:15}) // "10–15 reps"
 * @example formatDose({kind:'reps',min:8,max:8,perSide:true}) // "8 per side"
 * @example formatDose({kind:'time',minSec:30,maxSec:45,perSide:true}) // "30–45 s / side"
 */
export function formatDose(dose: Dose): string {
  if (dose.kind === 'reps') {
    const r = range(dose.min, dose.max);
    if (dose.perSide) return `${r} per side`;
    return `${r} ${dose.min === dose.max && dose.min === 1 ? 'rep' : 'reps'}`;
  }
  const t = `${range(dose.minSec, dose.maxSec)} s`;
  return dose.perSide ? `${t} / side` : t;
}

/** "1 set" / "3 sets". */
export function formatSets(n: number): string {
  return `${n} ${n === 1 ? 'set' : 'sets'}`;
}

/**
 * Countdown display `m:ss`, rounding UP to whole seconds (so "0:01" shows until the end).
 * Negative values are treated as zero.
 * @example formatDuration(65000) // "1:05"
 * @example formatDuration(8200) // "0:09"
 */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Short English label of a non-band equipment kind. */
export const EQUIPMENT_LABELS: Readonly<Record<Exclude<EquipmentOption['kind'], 'band' | 'bar'>, string>> = {
  bodyweight: 'Bodyweight',
  chair: 'Chair',
  bench: 'Bench',
  doorAnchor: 'Door anchor',
  column: 'Column',
  mat: 'Mat',
};

/**
 * Plain-English description of one equipment option (for aria-labels / titles).
 * @example describeEquipmentOption({kind:'band',levels:[4,2],combined:true}) // "Bands 4 + 2 combined"
 */
export function describeEquipmentOption(opt: EquipmentOption): string {
  switch (opt.kind) {
    case 'band':
      if (opt.levels.length === 1) return `Band ${opt.levels[0]}`;
      if (opt.combined) return `Bands ${opt.levels.join(' + ')} combined`;
      return `Band ${opt.levels.join(' or ')}`;
    case 'bar':
      return `Bar ${opt.weightKg} kg`;
    default:
      return EQUIPMENT_LABELS[opt.kind];
  }
}

/** Equipment setup with the mat hidden when anything else is used alongside it. */
export function visibleSetup(setup: EquipmentOption[]): EquipmentOption[] {
  return setup.length > 1 ? setup.filter((o) => o.kind !== 'mat') : setup;
}

/** Plain-English description of all alternatives, e.g. "Bodyweight, or Band 3". */
export function describeEquipment(alternatives: EquipmentAlternatives): string {
  return alternatives
    .map((setup) => visibleSetup(setup).map(describeEquipmentOption).join(' with '))
    .join(', or ');
}

/** Effective prescription of a workout row in a training phase. */
export interface ResolvedItem {
  /** Sets (or rounds) to do. */
  sets: number;
  /** Equipment for an exercise row (early override applied); `undefined` for supersets (see parts). */
  equipment?: EquipmentAlternatives;
  /** Notes to show: row notes, then early-phase notes when in `early`. */
  notes: LocalizedText[];
}

/**
 * Apply the training phase to a row.
 * - sets: `early` → `item.setsEarly ?? min(item.sets, program.earlySetsCap)`, else `item.sets`.
 * - equipment: `early` → `item.early?.equipment ?? item.equipment`.
 * - notes: row notes plus `item.early?.notes` in `early`.
 */
export function resolveItemForPhase(
  item: WorkoutItem,
  program: Pick<Program, 'earlySetsCap'>,
  phase: TrainingPhase,
): ResolvedItem {
  const early = phase === 'early';
  const sets = early ? (item.setsEarly ?? Math.min(item.sets, program.earlySetsCap)) : item.sets;
  const notes: LocalizedText[] = item.notes ? [item.notes] : [];
  if (item.kind === 'superset') return { sets, notes };
  const exercise: ExerciseItem = item;
  if (early && exercise.early?.notes) notes.push(exercise.early.notes);
  return {
    sets,
    equipment: early ? (exercise.early?.equipment ?? exercise.equipment) : exercise.equipment,
    notes,
  };
}

/** Rough seconds of work for one set at the given dose (3 s per rep). */
function doseSeconds(dose: Dose): number {
  const base = dose.kind === 'reps' ? dose.max * 3 : dose.maxSec;
  return dose.perSide ? base * 2 : base;
}

/**
 * Rough workout length in minutes (main part only, no warm-up/stretching),
 * rounded to the nearest 5.
 */
export function estimateWorkoutMinutes(
  workout: Workout,
  program: Pick<Program, 'earlySetsCap' | 'rest'>,
  phase: TrainingPhase,
): number {
  let seconds = 0;
  for (const item of workout.items) {
    const { sets } = resolveItemForPhase(item, program, phase);
    const work =
      item.kind === 'superset'
        ? item.parts.reduce((sum, p) => sum + doseSeconds(p.dose) + 10, 0)
        : doseSeconds(item.dose);
    const rest = item.restSec ?? program.rest.betweenSetsSec;
    seconds += sets * work + Math.max(0, sets - 1) * rest + program.rest.betweenItemsSec;
  }
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}
