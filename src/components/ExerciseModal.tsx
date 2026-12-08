import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { EquipmentAlternatives, ExerciseId, LocalizedText } from '@/types';
import { getExercise } from '@/data';
import { ExerciseFigure } from '@/figure';
import { hasBand } from '@/lib/bands';
import { localize } from '@/lib/format';
import { usePreferences } from '@/state/preferences';
import { testIds } from '@/testing/testIds';
import { BandCallout } from './BandCallout';
import { EquipmentList } from './EquipmentList';
import { LocalizedName } from './LocalizedName';

/** Props of {@link ExerciseModal}. */
export interface ExerciseModalProps {
  /** Exercise to show; `null` keeps the dialog closed. */
  exerciseId: ExerciseId | null;
  /** Equipment as prescribed in the program; defaults to the exercise's default equipment. */
  equipment?: EquipmentAlternatives;
  /** Program notes for this row (already resolved for the training phase). */
  notes?: LocalizedText[];
  /** Close request (close button, Escape, backdrop tap). */
  onClose: () => void;
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog with a large animated figure, the exercise name (tap to flip language),
 * equipment (a {@link BandCallout} when bands are involved, otherwise small chips), notes and numbered technique cues in the current locale.
 * Closes on Escape, backdrop tap or the close button; traps Tab focus and restores focus on close.
 */
export function ExerciseModal({ exerciseId, equipment, notes, onClose }: ExerciseModalProps) {
  const { locale } = usePreferences();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const open = exerciseId !== null;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === 'Tab' && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
        const first = items[0];
        const last = items[items.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  if (exerciseId === null) return null;
  const exercise = getExercise(exerciseId);
  const shownEquipment = equipment ?? exercise.defaultEquipment;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testIds.exerciseModal.dialog}
        className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-surface-2 p-4 shadow-2xl sm:rounded-2xl"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-start gap-2">
          <h2 id={titleId} data-testid={testIds.exerciseModal.title} className="min-w-0 flex-1 text-xl">
            <LocalizedName text={exercise.name} className="text-xl" />
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
            data-testid={testIds.exerciseModal.close}
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-3 hover:text-ink"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div data-testid={testIds.exerciseModal.figure} className="my-3 flex justify-center text-ink">
          <ExerciseFigure exerciseId={exerciseId} size={240} title={localize(exercise.name, locale)} className="h-auto w-full max-w-60" />
        </div>

        {hasBand(shownEquipment) ? (
          <div className="mb-3">
            <BandCallout equipment={shownEquipment} size="md" testId={testIds.exerciseModal.equipment} />
          </div>
        ) : shownEquipment.length > 0 && (
          <div className="mb-3">
            <EquipmentList equipment={shownEquipment} testId={testIds.exerciseModal.equipment} />
          </div>
        )}

        {notes && notes.length > 0 && (
          <div data-testid={testIds.exerciseModal.notes} className="mb-3 space-y-1 text-sm text-ink-muted" lang={locale}>
            {notes.map((n, i) => (
              <p key={i}>{localize(n, locale)}</p>
            ))}
          </div>
        )}

        {exercise.cues.length > 0 && (
          <ol data-testid={testIds.exerciseModal.cues} className="list-decimal space-y-1.5 pl-6 text-base" lang={locale}>
            {exercise.cues.map((cue, i) => (
              <li key={i}>{localize(cue, locale)}</li>
            ))}
          </ol>
        )}
      </div>
    </div>,
    document.body,
  );
}
