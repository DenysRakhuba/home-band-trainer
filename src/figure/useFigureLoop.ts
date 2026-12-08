import { useEffect, useRef, useState, type RefObject } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Current `prefers-reduced-motion` media query state (false where `matchMedia` is missing). */
function queryReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : false;
}

/** Tracks the user's `prefers-reduced-motion` setting, live. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(queryReducedMotion);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = () => setReduced(mql.matches);
    onChange();
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

/** Options of {@link useFigureLoop}. */
export interface FigureLoopOptions {
  /** Run the loop at all (false → no `requestAnimationFrame` is ever requested). */
  active: boolean;
  /** Playback rate; 1 = authored speed. Read every frame, so changing it does not restart. */
  speed: number;
  /** Called once per animation frame with the animation clock in ms. */
  onFrame: (timeMs: number) => void;
  /** Called when the loop stops (inactive / unmount) so the caller can restore a still pose. */
  onStop: () => void;
}

/**
 * Drives a per-frame callback with `requestAnimationFrame` while `active` and while `targetRef`
 * is on screen (IntersectionObserver; assumed visible where unsupported). The clock pauses while
 * off screen and resumes where it left off. Does not re-render the component.
 */
export function useFigureLoop(targetRef: RefObject<Element>, options: FigureLoopOptions): void {
  const { active } = options;
  const latest = useRef(options);
  latest.current = options;
  const clock = useRef(0);

  useEffect(() => {
    if (!active) return;
    const el = targetRef.current;
    let raf = 0;
    let last: number | null = null;
    let visible = true;

    const tick = (now: number) => {
      if (last !== null) clock.current += (now - last) * latest.current.speed;
      last = now;
      latest.current.onFrame(clock.current);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf) return;
      last = null;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    let observer: IntersectionObserver | undefined;
    if (el && typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        visible = entry ? entry.isIntersecting : visible;
        if (visible) start();
        else stop();
      });
      observer.observe(el);
    }
    if (visible) start();

    return () => {
      stop();
      observer?.disconnect();
      latest.current.onStop();
    };
  }, [active, targetRef]);
}
