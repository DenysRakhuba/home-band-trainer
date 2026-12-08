import { useState } from 'react';
import { EXERCISE_IDS } from '@/types';
import { testIds } from '@/testing/testIds';
import { ANIMATIONS } from './animations';
import { ExerciseFigure } from './ExerciseFigure';

/** Dev page listing every figure animation (route `/dev/figures`) for visual review. */
export default function FigureGallery() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [keyframes, setKeyframes] = useState(false);
  return (
    <div data-testid={testIds.figure.gallery} className="mx-auto max-w-5xl p-4">
      <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-4 bg-[var(--color-surface)] py-2">
        <h1 className="text-lg font-semibold">Figures ({EXERCISE_IDS.length})</h1>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="rounded-lg bg-[var(--color-surface-3)] px-3 py-1.5 text-sm"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={keyframes}
            onChange={(e) => setKeyframes(e.target.checked)}
          />
          Keyframes
        </label>
        <label className="flex items-center gap-2 text-sm">
          Speed
          <input
            type="range"
            min={0.25}
            max={2}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            aria-label="Animation speed"
          />
          <span className="w-10 tabular-nums">{speed}×</span>
        </label>
      </div>
      {keyframes ? (
        <div className="flex flex-wrap gap-3">
          {EXERCISE_IDS.map((id) => (
            <figure key={id} className="rounded-xl bg-[var(--color-surface-2)] p-2">
              <figcaption className="text-xs text-[var(--color-ink-muted)]">{id}</figcaption>
              <div className="flex flex-wrap gap-2">
                {ANIMATIONS[id].keyframes.map((_, i) => (
                  <ExerciseFigure
                    key={i}
                    exerciseId={id}
                    size={160}
                    frame={i}
                    title={`${id} #${i}`}
                  />
                ))}
              </div>
            </figure>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {EXERCISE_IDS.map((id) => (
            <figure
              key={id}
              className="flex flex-col items-center gap-1 rounded-xl bg-[var(--color-surface-2)] p-2"
            >
              <ExerciseFigure
                exerciseId={id}
                size={150}
                animate={playing}
                speed={speed}
                className="h-auto w-full max-w-[150px]"
              />
              <figcaption className="text-center text-xs text-[var(--color-ink-muted)]">
                {id}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
