/**
 * Kind of audio cue.
 * - `tick` — short low beep (countdown 3-2-1).
 * - `end` — two higher tones (timer finished).
 */
export type BeepKind = 'tick' | 'end';

/** A single tone: frequency (Hz), start offset and length (seconds). */
interface Tone {
  freq: number;
  offset: number;
  length: number;
}

const TONES: Record<BeepKind, Tone[]> = {
  tick: [{ freq: 660, offset: 0, length: 0.08 }],
  end: [
    { freq: 990, offset: 0, length: 0.15 },
    { freq: 1320, offset: 0.2, length: 0.25 },
  ],
};

/** Peak gain of a beep. */
const VOLUME = 0.3;

let sharedContext: AudioContext | null = null;

/** Lazily create the shared AudioContext; `null` when Web Audio is unavailable. */
function getContext(): AudioContext | null {
  if (sharedContext) return sharedContext;
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    sharedContext = new Ctor();
  } catch {
    sharedContext = null;
  }
  return sharedContext;
}

/** Resume a suspended context, ignoring failures. */
function resume(ctx: AudioContext): void {
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => undefined);
  }
}

/**
 * Play a short beep. Never throws; silently does nothing when audio is unavailable.
 *
 * @param kind - `'tick'` for a countdown tick, `'end'` for a timer end (two higher tones).
 */
export function beep(kind: BeepKind): void {
  try {
    const ctx = getContext();
    if (!ctx) return;
    resume(ctx);
    const t0 = ctx.currentTime;
    for (const tone of TONES[kind]) {
      const start = t0 + tone.offset;
      const end = start + tone.length;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(tone.freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(VOLUME, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.02);
    }
  } catch {
    // Audio is best effort.
  }
}

/**
 * Create/resume the shared AudioContext from inside a user gesture (tap handler).
 * iOS Safari only allows audio after this. Safe to call repeatedly; never throws.
 */
export function unlockAudio(): void {
  try {
    const ctx = getContext();
    if (!ctx) return;
    resume(ctx);
    // Play one silent sample so iOS marks the context as user-activated.
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Audio is best effort.
  }
}

/**
 * Vibrate the device when the Vibration API exists. Never throws.
 *
 * @param pattern - Duration in ms, or an on/off pattern.
 */
export function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Vibration is best effort.
  }
}

/** Reset the shared AudioContext. For tests only. */
export function resetAudioForTests(): void {
  sharedContext = null;
}
