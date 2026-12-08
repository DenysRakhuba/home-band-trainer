import { BANDS } from '@/data';
import {
  bandRingColor,
  bandRingShadow,
  bandStripeShadow,
  describeBandOption,
  firstBandLevel,
  hasBand,
  isDarkBandColor,
  LIGHT_RING_COLOR,
  relativeLuminance,
  SUBTLE_RING_COLOR,
} from './bands';

describe('band contrast helpers', () => {
  it('computes WCAG relative luminance for hex colors', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1);
    expect(relativeLuminance('#fff')).toBeCloseTo(1);
    expect(relativeLuminance('rebeccapurple')).toBeNull();
  });

  it('treats black / near-black bands as dark and gives them a light 2px ring', () => {
    expect(isDarkBandColor('#000000')).toBe(true);
    expect(isDarkBandColor(BANDS[2].color)).toBe(true);
    expect(bandRingColor(BANDS[2].color)).toBe(LIGHT_RING_COLOR);
    expect(bandRingShadow(BANDS[2].color)).toBe(`0 0 0 2px ${LIGHT_RING_COLOR}`);
  });

  it('keeps a subtle ring for saturated / light colors', () => {
    for (const color of ['#dc2626', '#2563eb', '#059669', '#facc15', '#ffffff']) {
      expect(isDarkBandColor(color)).toBe(false);
      expect(bandRingColor(color)).toBe(SUBTLE_RING_COLOR);
    }
    expect(isDarkBandColor('not-a-color')).toBe(false);
  });

  it('adds a light edge to stripes of dark colors only', () => {
    expect(bandStripeShadow('#111827', 6)).toBe(`inset 6px 0 0 #111827, inset 8px 0 0 ${LIGHT_RING_COLOR}`);
    expect(bandStripeShadow('#dc2626', 6)).toBe('inset 6px 0 0 #dc2626');
  });
});

describe('band equipment helpers', () => {
  it('detects bands and the first band level', () => {
    expect(hasBand([[{ kind: 'bodyweight' }]])).toBe(false);
    expect(hasBand([[{ kind: 'bodyweight' }], [{ kind: 'band', levels: [3] }]])).toBe(true);
    expect(firstBandLevel([[{ kind: 'mat' }], [{ kind: 'band', levels: [4, 2], combined: true }]])).toBe(4);
    expect(firstBandLevel([[{ kind: 'mat' }]])).toBeNull();
  });

  it('describes single, combined and range options', () => {
    expect(describeBandOption({ kind: 'band', levels: [2] }).headline).toBe('Level 2 · Black · 7–16 kg');
    expect(describeBandOption({ kind: 'band', levels: [5, 3], combined: true }).headline).toBe('5 + 3 together');
    expect(describeBandOption({ kind: 'band', levels: [3, 4] }).headline).toBe('Level 3–4 · pick one');
  });
});
