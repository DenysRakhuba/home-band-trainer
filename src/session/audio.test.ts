import { beep, resetAudioForTests, unlockAudio, vibrate } from './audio';

/** Minimal Web Audio fake recording started oscillators. */
class FakeAudioContext {
  static oscillators: { freq: number }[] = [];
  state = 'suspended';
  currentTime = 0;
  destination = {};
  resume = vi.fn(() => Promise.resolve());
  createOscillator() {
    const osc = {
      type: 'sine',
      frequency: { setValueAtTime: (f: number) => FakeAudioContext.oscillators.push({ freq: f }) },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    };
    return osc;
  }
  createGain() {
    return {
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    };
  }
  createBuffer() {
    return {};
  }
  createBufferSource() {
    return { buffer: null, connect: vi.fn(), start: vi.fn() };
  }
}

describe('audio', () => {
  afterEach(() => {
    resetAudioForTests();
    vi.unstubAllGlobals();
    FakeAudioContext.oscillators = [];
  });

  it('never throws when Web Audio is unavailable', () => {
    vi.stubGlobal('AudioContext', undefined);
    expect(() => beep('tick')).not.toThrow();
    expect(() => beep('end')).not.toThrow();
    expect(() => unlockAudio()).not.toThrow();
  });

  it('never throws when the context constructor fails', () => {
    vi.stubGlobal(
      'AudioContext',
      class {
        constructor() {
          throw new Error('nope');
        }
      },
    );
    expect(() => beep('end')).not.toThrow();
  });

  it('plays one tone for tick and two higher tones for end', () => {
    vi.stubGlobal('AudioContext', FakeAudioContext);
    beep('tick');
    expect(FakeAudioContext.oscillators).toHaveLength(1);
    const tick = FakeAudioContext.oscillators[0]?.freq ?? 0;
    beep('end');
    const endTones = FakeAudioContext.oscillators.slice(1);
    expect(endTones).toHaveLength(2);
    expect(endTones.every((o) => o.freq > tick)).toBe(true);
    expect(() => unlockAudio()).not.toThrow();
  });

  it('vibrates only when supported', () => {
    const fn = vi.fn(() => true);
    Object.defineProperty(navigator, 'vibrate', { value: fn, configurable: true });
    vibrate([100, 50, 100]);
    expect(fn).toHaveBeenCalledWith([100, 50, 100]);
    Reflect.deleteProperty(navigator, 'vibrate');
    expect(() => vibrate(100)).not.toThrow();
  });
});
