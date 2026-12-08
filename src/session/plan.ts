import { getExercise } from '@/data';
import type {
  BodySide,
  Dose,
  EquipmentAlternatives,
  ExerciseId,
  GuidedRoutine,
  LocalizedText,
  Program,
  SessionOptions,
  SessionPhase,
  SessionPlan,
  SessionStep,
  WorkoutId,
  WorkoutItem,
} from '@/types';

/** Separator used when merging two notes into one. */
const NOTE_SEPARATOR = ' · ';

/** Merge two optional localized notes; `undefined` when both are missing. */
function mergeNotes(a?: LocalizedText, b?: LocalizedText): LocalizedText | undefined {
  if (!a) return b;
  if (!b) return a;
  return { en: `${a.en}${NOTE_SEPARATOR}${b.en}`, uk: `${a.uk}${NOTE_SEPARATOR}${b.uk}` };
}

/**
 * Sides a dose is run on: timed per-side doses are split into left + right,
 * everything else is a single step.
 */
function sidesFor(dose: Dose): (BodySide | undefined)[] {
  return dose.kind === 'time' && dose.perSide ? ['left', 'right'] : [undefined];
}

/** Dose for one concrete step (`perSide` resolved for split sides). */
function doseForSide(dose: Dose, side: BodySide | undefined): Dose {
  return side ? { ...dose, perSide: false } : dose;
}

/** Number of sets/rounds of a row in the given phase. */
function setCountFor(item: WorkoutItem, program: Program, early: boolean): number {
  if (!early) return item.sets;
  return item.setsEarly ?? Math.min(item.sets, program.earlySetsCap);
}

/** True when the exercise is leg-dominant (longer rest). */
function isLegDominant(id: ExerciseId): boolean {
  return getExercise(id)?.isLegDominant ?? false;
}

/** Build a step key from its parts. */
function stepKey(parts: (string | number | undefined)[]): string {
  return parts.filter((p) => p !== undefined).join(':');
}

/** Expand a guided routine (warm-up or stretching) into steps. */
function buildGuidedSteps(routine: GuidedRoutine, phase: SessionPhase): SessionStep[] {
  const steps: SessionStep[] = [];
  const itemCount = routine.steps.length;
  routine.steps.forEach((g, itemIndex) => {
    for (const side of sidesFor(g.dose)) {
      const step: SessionStep = {
        key: stepKey([phase, itemIndex, side]),
        phase,
        exerciseId: g.exerciseId,
        itemIndex,
        itemCount,
        setNumber: 1,
        setCount: 1,
        dose: doseForSide(g.dose, side),
        equipment: g.equipment ?? [],
        restAfterSec: null,
        autoAdvance: g.dose.kind === 'time',
      };
      if (side) step.side = side;
      if (g.notes) step.notes = g.notes;
      steps.push(step);
    }
  });
  return steps;
}

/** One exercise as it appears in a set/round of a row. */
interface RowPart {
  exerciseId: ExerciseId;
  dose: Dose;
  equipment: EquipmentAlternatives;
  notes?: LocalizedText;
}

/** Expand the workout rows into steps. */
function buildWorkoutSteps(program: Program, workoutId: WorkoutId, early: boolean): SessionStep[] {
  const items = program.workouts[workoutId].items;
  const { rest } = program;
  const steps: SessionStep[] = [];

  items.forEach((item, itemIndex) => {
    const setCount = setCountFor(item, program, early);
    let parts: RowPart[];
    let betweenSetsSec: number;
    if (item.kind === 'exercise') {
      parts = [
        {
          exerciseId: item.exerciseId,
          dose: item.dose,
          equipment: early ? (item.early?.equipment ?? item.equipment) : item.equipment,
          notes: early ? mergeNotes(item.notes, item.early?.notes) : item.notes,
        },
      ];
      betweenSetsSec =
        item.restSec ??
        (isLegDominant(item.exerciseId) ? rest.legsBetweenSetsSec : rest.betweenSetsSec);
    } else {
      parts = item.parts.map((p) => ({
        exerciseId: p.exerciseId,
        dose: p.dose,
        equipment: p.equipment,
        notes: mergeNotes(item.notes, p.notes),
      }));
      betweenSetsSec =
        item.restSec ??
        (item.parts.some((p) => isLegDominant(p.exerciseId))
          ? rest.legsBetweenSetsSec
          : rest.betweenSetsSec);
    }
    const isSuperset = item.kind === 'superset';

    for (let setNumber = 1; setNumber <= setCount; setNumber++) {
      const isLastSet = setNumber === setCount;
      parts.forEach((part, partIndex) => {
        const isLastPart = partIndex === parts.length - 1;
        const sides = sidesFor(part.dose);
        sides.forEach((side, sideIndex) => {
          const isLastSide = sideIndex === sides.length - 1;
          const restAfterSec =
            isLastPart && isLastSide ? (isLastSet ? rest.betweenItemsSec : betweenSetsSec) : null;
          const step: SessionStep = {
            key: stepKey([
              'workout',
              item.id,
              `s${setNumber}`,
              isSuperset ? `p${partIndex}` : undefined,
              side,
            ]),
            phase: 'workout',
            exerciseId: part.exerciseId,
            itemId: item.id,
            itemIndex,
            itemCount: items.length,
            setNumber,
            setCount,
            dose: doseForSide(part.dose, side),
            equipment: part.equipment,
            restAfterSec,
            // The right side of a timed per-side set follows the left side hands-free.
            autoAdvance: side === 'right',
          };
          if (isSuperset) {
            step.partIndex = partIndex;
            step.partCount = parts.length;
          }
          if (side) step.side = side;
          if (part.notes) step.notes = part.notes;
          steps.push(step);
        });
      });
    }
  });

  // The last workout step keeps its between-rows rest: exercises can be done in any
  // order, so the plan-order last row may be followed by a postponed one. The reducer
  // drops the rest when the next step is in another phase (e.g. stretching).
  return steps;
}

/**
 * Expand a program's workout into the flat list of steps the session player walks through:
 * warm-up (optional) → workout → stretching (optional).
 *
 * - Exercise rows produce one step per set; superset rows one step per part per round.
 * - Set counts and equipment/notes honour the `early` training phase.
 * - Timed per-side doses are split into a `left` and a `right` step.
 * - `restAfterSec` follows the program's rest settings; guided steps have no rest.
 *   The reducer skips the rest when the next step belongs to another phase.
 *
 * @param program - Program of the profile.
 * @param workoutId - Workout to run.
 * @param options - Phases to include and the training phase.
 * @returns The session plan.
 */
export function buildSessionPlan(
  program: Program,
  workoutId: WorkoutId,
  options: SessionOptions,
): SessionPlan {
  const early = options.trainingPhase === 'early';
  const steps: SessionStep[] = [
    ...(options.includeWarmUp ? buildGuidedSteps(program.warmUp, 'warmup') : []),
    ...buildWorkoutSteps(program, workoutId, early),
    ...(options.includeCoolDown ? buildGuidedSteps(program.coolDown, 'stretch') : []),
  ];
  return { profile: program.profile, workoutId, options: { ...options }, steps };
}

/**
 * Index of the first step of a workout row.
 *
 * @param plan - Session plan.
 * @param itemId - `WorkoutItem.id`.
 * @returns Step index, or -1 when the row is not in the plan.
 */
export function findStepIndexForItem(plan: SessionPlan, itemId: string): number {
  return plan.steps.findIndex((s) => s.itemId === itemId);
}

/** Half-open index range `[start, end)` of a phase's steps in a plan. */
export interface PhaseRange {
  /** Index of the first step of the phase. */
  start: number;
  /** Index one past the last step of the phase (equals `start` when empty). */
  end: number;
}

/**
 * Index range of a phase within a plan.
 *
 * @param plan - Session plan.
 * @param phase - Phase to look up.
 * @returns `{start, end}` (half-open); `null` when the plan has no steps of that phase.
 */
export function getPhaseRange(plan: SessionPlan, phase: SessionPhase): PhaseRange | null {
  const start = plan.steps.findIndex((s) => s.phase === phase);
  if (start < 0) return null;
  let end = start;
  while (end < plan.steps.length && plan.steps[end]?.phase === phase) end++;
  return { start, end };
}

/**
 * Whether two steps belong to the same row (workout) or guided step
 * (left/right halves of a hold count as one).
 */
export function isSameItem(a: SessionStep, b: SessionStep): boolean {
  return a.phase === b.phase && a.itemIndex === b.itemIndex;
}
