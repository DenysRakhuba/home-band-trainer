import { useId, useState } from 'react';
import type { EquipmentAlternatives, ExerciseId, GuidedRoutine, LocalizedText } from '@/types';
import { getExercise } from '@/data';
import { formatDose, localize } from '@/lib/format';
import { usePreferences } from '@/state/preferences';
import { testIds } from '@/testing/testIds';
import { LocalizedName } from './LocalizedName';
import { PreviewButton } from './PreviewButton';

/** Details passed to `onPreview` when a routine step thumbnail is tapped. */
export interface RoutinePreviewRequest {
  /** Exercise to show. */
  exerciseId: ExerciseId;
  /** Step equipment, if any. */
  equipment?: EquipmentAlternatives;
  /** Step notes, if any. */
  notes?: LocalizedText[];
}

/** Props of {@link RoutineSection}. */
export interface RoutineSectionProps {
  /** Which routine (drives test ids). */
  phase: 'warmup' | 'stretch';
  /** Heading, e.g. "Warm-up"; the duration is appended. */
  label: string;
  /** The routine. */
  routine: GuidedRoutine;
  /** Called when a step thumbnail is tapped. */
  onPreview: (request: RoutinePreviewRequest) => void;
  /** Start expanded. Default false. */
  defaultOpen?: boolean;
}

/** Compact collapsible list of a guided routine: "Warm-up (8 min)" → names + doses, tappable previews. */
export function RoutineSection({ phase, label, routine, onPreview, defaultOpen = false }: RoutineSectionProps) {
  const { locale } = usePreferences();
  const [open, setOpen] = useState(defaultOpen);
  const listId = useId();

  return (
    <section data-testid={testIds.overview.routine(phase)} className="rounded-xl bg-surface-2">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          data-testid={testIds.overview.routineToggle(phase)}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-left font-semibold"
        >
          <span>
            {label} <span className="font-normal text-ink-muted">({routine.durationMin} min)</span>
          </span>
          <span aria-hidden="true" className={`text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}>
            ▾
          </span>
        </button>
      </h2>
      {open && (
        <div id={listId} className="px-2 pb-2">
          {routine.notes && <p className="px-2 pb-2 text-sm text-ink-muted" lang={locale}>{localize(routine.notes, locale)}</p>}
          <ol className="divide-y divide-surface-3">
            {routine.steps.map((step, i) => (
              <li key={i} data-testid={testIds.overview.routineStep(phase, i)} className="flex items-center gap-3 py-1.5">
                <PreviewButton
                  exerciseId={step.exerciseId}
                  size={44}
                  testId={testIds.overview.routinePreview(phase, i)}
                  onOpen={(exerciseId) =>
                    onPreview({ exerciseId, equipment: step.equipment, notes: step.notes ? [step.notes] : undefined })
                  }
                />
                <div className="min-w-0 flex-1">
                  <LocalizedName text={getExercise(step.exerciseId).name} className="text-sm" />
                  {step.notes && (
                    <p className="text-xs text-ink-muted" lang={locale}>
                      {localize(step.notes, locale)}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-sm tabular-nums text-ink-muted">{formatDose(step.dose)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
