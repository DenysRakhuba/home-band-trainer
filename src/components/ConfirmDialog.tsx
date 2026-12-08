import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { testIds } from '@/testing/testIds';

/** Props of {@link ConfirmDialog}. */
export interface ConfirmDialogProps {
  /** Whether the dialog is shown. */
  open: boolean;
  /** Question, e.g. "Leave the session?". */
  title: string;
  /** Supporting text under the title. */
  message?: string;
  /** Label of the confirming (destructive) button. */
  confirmLabel: string;
  /** Label of the cancelling button. Default "Cancel". */
  cancelLabel?: string;
  /** Called when the user confirms. */
  onConfirm: () => void;
  /** Called on Cancel, Escape or a backdrop tap. */
  onCancel: () => void;
}

/**
 * Small modal confirmation (`role="alertdialog"`). Focus starts on the safe
 * (cancel) button so an accidental double tap never confirms.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancelRef.current();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
        data-testid={testIds.confirm.dialog}
        className="w-full max-w-sm rounded-2xl bg-surface-2 p-5 shadow-2xl"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        <h2 id={titleId} data-testid={testIds.confirm.title} className="text-xl font-black">
          {title}
        </h2>
        {message && (
          <p id={messageId} className="mt-2 text-ink-muted">
            {message}
          </p>
        )}
        <div className="mt-5 flex flex-col gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            data-testid={testIds.confirm.cancel}
            className="min-h-12 rounded-xl bg-accent text-lg font-black text-accent-ink"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid={testIds.confirm.confirm}
            className="min-h-12 rounded-xl bg-surface-3 text-lg font-bold"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
