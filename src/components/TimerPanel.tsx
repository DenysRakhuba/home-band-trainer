import type { TimerKind } from '@/types';
import { formatDuration } from '@/lib/format';
import { testIds } from '@/testing/testIds';

/** Props of {@link TimerPanel}. */
export interface TimerPanelProps {
  /** Work countdown (green) or rest (blue). */
  kind: TimerKind;
  /** Remaining time, ms. */
  remainingMs: number;
  /** Total planned length, ms (for the progress ring). */
  durationMs: number;
  /** Whether the countdown is paused (shows Resume instead of Pause). */
  paused: boolean;
  /** Remove 15 s. */
  onMinus: () => void;
  /** Add 15 s. */
  onPlus: () => void;
  /** Pause the countdown. */
  onPause: () => void;
  /** Resume the countdown. */
  onResume: () => void;
  /** End the countdown now. */
  onSkip: () => void;
}

const R = 88;
const CIRC = 2 * Math.PI * R;

const btnBase =
  'flex min-h-14 flex-1 items-center justify-center rounded-xl px-2 text-lg font-bold active:scale-95 transition-transform';
const btn = `${btnBase} bg-surface-3 text-ink`;

/**
 * Presentational countdown: a progress ring colored by kind, huge `m:ss`, and
 * −15 s / Pause|Resume / +15 s / Skip buttons. The display is a `role="timer"` live region.
 */
export function TimerPanel({
  kind,
  remainingMs,
  durationMs,
  paused,
  onMinus,
  onPlus,
  onPause,
  onResume,
  onSkip,
}: TimerPanelProps) {
  const fraction = durationMs > 0 ? Math.min(1, Math.max(0, remainingMs / durationMs)) : 0;
  const color = kind === 'work' ? 'var(--color-work)' : 'var(--color-rest)';
  const label = kind === 'work' ? 'Work' : 'Rest';
  const time = formatDuration(remainingMs);

  return (
    <section aria-label={`${label} timer`} data-testid={testIds.timer.root} data-kind={kind} className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-64">
        <svg viewBox="0 0 200 200" className="h-auto w-full -rotate-90" aria-hidden="true">
          <circle cx="100" cy="100" r={R} fill="none" stroke="var(--color-surface-3)" strokeWidth="12" />
          <circle
            cx="100"
            cy="100"
            r={R}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - fraction)}
            style={{ transition: 'stroke-dashoffset 0.25s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span data-testid={testIds.timer.kind} className="text-sm font-bold uppercase tracking-widest" style={{ color }}>
            {paused ? `${label} · paused` : label}
          </span>
          <span
            role="timer"
            aria-live="polite"
            aria-atomic="true"
            aria-label={`${label} time remaining ${time}`}
            data-testid={testIds.timer.remaining}
            className="text-6xl font-black tabular-nums text-ink"
          >
            {time}
          </span>
        </div>
      </div>

      <div className="flex w-full max-w-sm gap-2">
        <button type="button" aria-label="Minus 15 seconds" data-testid={testIds.timer.minus} onClick={onMinus} className={btn}>
          −15 s
        </button>
        {paused ? (
          <button type="button" data-testid={testIds.timer.resume} onClick={onResume} className={`${btnBase} bg-accent text-accent-ink`}>
            Resume
          </button>
        ) : (
          <button type="button" data-testid={testIds.timer.pause} onClick={onPause} className={btn}>
            Pause
          </button>
        )}
        <button type="button" aria-label="Plus 15 seconds" data-testid={testIds.timer.plus} onClick={onPlus} className={btn}>
          +15 s
        </button>
      </div>
      <button type="button" data-testid={testIds.timer.skip} onClick={onSkip} className={`${btn} w-full max-w-sm flex-none`}>
        Skip
      </button>
    </section>
  );
}
