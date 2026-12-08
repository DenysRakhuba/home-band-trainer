import { fixtureProgram } from './__fixtures__/program';
import {
  describeEquipment,
  describeEquipmentOption,
  formatDose,
  formatDuration,
  formatSets,
  localize,
  resolveItemForPhase,
} from './format';

const [squat, pushUp, superset] = fixtureProgram.workouts.A.items;

describe('localize', () => {
  it('picks the locale and falls back to English', () => {
    expect(localize({ en: 'Squat', uk: 'Присід' }, 'uk')).toBe('Присід');
    expect(localize({ en: 'Squat', uk: '' }, 'uk')).toBe('Squat');
  });
});

describe('formatDose', () => {
  it.each([
    [{ kind: 'reps', min: 10, max: 15 }, '10–15 reps'],
    [{ kind: 'reps', min: 12, max: 12 }, '12 reps'],
    [{ kind: 'time', minSec: 40, maxSec: 60 }, '40–60 s'],
    [{ kind: 'reps', min: 8, max: 8, perSide: true }, '8 per side'],
    [{ kind: 'time', minSec: 30, maxSec: 45, perSide: true }, '30–45 s / side'],
    [{ kind: 'time', minSec: 30, maxSec: 30 }, '30 s'],
  ] as const)('%j → %s', (dose, expected) => {
    expect(formatDose(dose)).toBe(expected);
  });
});

describe('formatSets', () => {
  it('pluralises', () => {
    expect(formatSets(1)).toBe('1 set');
    expect(formatSets(3)).toBe('3 sets');
  });
});

describe('formatDuration', () => {
  it('formats m:ss rounding up', () => {
    expect(formatDuration(65_000)).toBe('1:05');
    expect(formatDuration(8_200)).toBe('0:09');
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(-500)).toBe('0:00');
    expect(formatDuration(600_000)).toBe('10:00');
  });
});

describe('describeEquipment', () => {
  it('describes options', () => {
    expect(describeEquipmentOption({ kind: 'band', levels: [3] })).toBe('Band 3');
    expect(describeEquipmentOption({ kind: 'band', levels: [3, 4] })).toBe('Band 3 or 4');
    expect(describeEquipmentOption({ kind: 'band', levels: [4, 2], combined: true })).toBe('Bands 4 + 2 combined');
    expect(describeEquipmentOption({ kind: 'bar', weightKg: 7 })).toBe('Bar 7 kg');
    expect(describeEquipmentOption({ kind: 'doorAnchor' })).toBe('Door anchor');
  });
  it('joins alternatives and hides the mat next to other gear', () => {
    expect(
      describeEquipment([[{ kind: 'bodyweight' }], [{ kind: 'band', levels: [3] }, { kind: 'mat' }]]),
    ).toBe('Bodyweight, or Band 3');
    expect(describeEquipment([[{ kind: 'mat' }]])).toBe('Mat');
  });
});

describe('resolveItemForPhase', () => {
  it('caps sets in the early phase', () => {
    expect(resolveItemForPhase(squat!, fixtureProgram, 'early').sets).toBe(2);
    expect(resolveItemForPhase(squat!, fixtureProgram, 'regular').sets).toBe(4);
  });
  it('prefers setsEarly over the cap', () => {
    expect(resolveItemForPhase(pushUp!, fixtureProgram, 'early').sets).toBe(3);
  });
  it('applies early equipment and notes', () => {
    const early = resolveItemForPhase(pushUp!, fixtureProgram, 'early');
    expect(early.equipment).toEqual([[{ kind: 'bodyweight' }, { kind: 'mat' }]]);
    expect(early.notes.map((n) => n.en)).toEqual(['No band in weeks 1–2']);
    const regular = resolveItemForPhase(pushUp!, fixtureProgram, 'regular');
    expect(regular.equipment).toEqual([[{ kind: 'band', levels: [3] }, { kind: 'mat' }]]);
    expect(regular.notes).toEqual([]);
  });
  it('handles supersets', () => {
    const r = resolveItemForPhase(superset!, fixtureProgram, 'early');
    expect(r).toEqual({ sets: 2, notes: [] });
  });
});
