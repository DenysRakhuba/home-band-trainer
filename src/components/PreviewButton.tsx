import type { ExerciseId } from '@/types';
import { getExercise } from '@/data';
import { ExerciseFigure } from '@/figure';

/** Props of {@link PreviewButton}. */
export interface PreviewButtonProps {
  /** Exercise to preview. */
  exerciseId: ExerciseId;
  /** Opens the exercise details. */
  onOpen: (exerciseId: ExerciseId) => void;
  /** `data-testid` of the button. */
  testId?: string;
  /** Thumbnail size, px. Default 56. */
  size?: number;
}

/** Small animated figure thumbnail; tapping it opens the exercise details. */
export function PreviewButton({ exerciseId, onOpen, testId, size = 56 }: PreviewButtonProps) {
  const name = getExercise(exerciseId).name.en;
  return (
    <button
      type="button"
      aria-label={`Show how to do ${name}`}
      data-testid={testId}
      onClick={() => onOpen(exerciseId)}
      className="shrink-0 rounded-lg bg-surface-3/50 p-0.5 text-ink hover:bg-surface-3"
    >
      <ExerciseFigure exerciseId={exerciseId} size={size} title={name} />
    </button>
  );
}
