import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { isProfileId, isWorkoutId, PROFILE_LABELS, type EquipmentAlternatives, type ExerciseId, type LocalizedText } from '@/types';
import { getProgram } from '@/data';
import { AppHeader } from '@/components/AppHeader';
import { ExerciseModal } from '@/components/ExerciseModal';
import { PhaseToggle } from '@/components/PhaseToggle';
import { RoutineSection } from '@/components/RoutineSection';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { WorkoutTable } from '@/components/WorkoutTable';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { usePreferences } from '@/state/preferences';
import { paths } from '@/routes';
import { testIds } from '@/testing/testIds';

interface ModalState {
  exerciseId: ExerciseId;
  equipment?: EquipmentAlternatives;
  notes?: LocalizedText[];
}

/**
 * Workout table (`/:profile/:workoutId`): warm-up list, exercise rows (start from any row),
 * stretching list and a sticky bar to toggle warm-up/stretching and start the session.
 */
export default function WorkoutOverview() {
  const { profile, workoutId } = useParams();
  const navigate = useNavigate();
  const { trainingPhase } = usePreferences();
  const wide = useMediaQuery('(min-width: 640px)');
  const [modal, setModal] = useState<ModalState | null>(null);
  const [includeWarmUp, setIncludeWarmUp] = useState(true);
  const [includeCoolDown, setIncludeCoolDown] = useState(true);

  if (!isProfileId(profile)) return <Navigate to={paths.home()} replace />;
  if (!isWorkoutId(workoutId)) return <Navigate to={paths.workouts(profile)} replace />;

  const program = getProgram(profile);
  const workout = program.workouts[workoutId];

  return (
    <>
      <AppHeader
        title={`${PROFILE_LABELS[profile]} · Workout ${workoutId}`}
        backTo={paths.workouts(profile)}
      />
      <main className="mx-auto flex max-w-5xl flex-col gap-3 p-3 pb-40 sm:p-4 sm:pb-40">
        <PhaseToggle
          testId={testIds.overview.phaseToggle}
          optionTestId={testIds.overview.phaseOption}
          className="sm:max-w-sm"
        />

        {program.warmUp.steps.length > 0 && (
          <RoutineSection phase="warmup" label="Warm-up" routine={program.warmUp} onPreview={setModal} />
        )}

        <WorkoutTable
          items={workout.items}
          program={program}
          phase={trainingPhase}
          layout={wide ? 'table' : 'cards'}
          onPreview={setModal}
          onStartHere={(itemId) => navigate(paths.session(profile, workoutId, { start: itemId, warmup: false, cooldown: includeCoolDown }))}
        />

        {program.coolDown.steps.length > 0 && (
          <RoutineSection phase="stretch" label="Stretching" routine={program.coolDown} onPreview={setModal} />
        )}
      </main>

      <div
        className="fixed inset-x-0 bottom-0 z-20 border-t border-surface-3 bg-surface/95 backdrop-blur"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-2 p-3 sm:flex-row sm:items-center">
          <div className="flex justify-around gap-4 sm:justify-start">
            <ToggleSwitch label="Warm-up" checked={includeWarmUp} onChange={setIncludeWarmUp} testId={testIds.overview.warmUpToggle} />
            <ToggleSwitch label="Stretching" checked={includeCoolDown} onChange={setIncludeCoolDown} testId={testIds.overview.coolDownToggle} />
          </div>
          <button
            type="button"
            data-testid={testIds.overview.startWorkout}
            onClick={() =>
              navigate(paths.session(profile, workoutId, { warmup: includeWarmUp, cooldown: includeCoolDown }))
            }
            className="min-h-14 flex-1 rounded-xl bg-accent text-lg font-black text-accent-ink active:scale-[0.98]"
          >
            Start workout
          </button>
        </div>
      </div>

      <ExerciseModal
        exerciseId={modal?.exerciseId ?? null}
        equipment={modal?.equipment}
        notes={modal?.notes}
        onClose={() => setModal(null)}
      />
    </>
  );
}
