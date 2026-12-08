import type { LocalizedText } from './i18n';

/**
 * Resistance band level from the Fokky loop-band set.
 * 1 is the lightest, 5 the heaviest.
 */
export type BandLevel = 1 | 2 | 3 | 4 | 5;

/** All band levels, lightest first. */
export const BAND_LEVELS: readonly BandLevel[] = [1, 2, 3, 4, 5] as const;

/** Static description of one band level (see `src/data/bands.ts`). */
export interface BandInfo {
  /** Band level, 1 (lightest) … 5 (heaviest). */
  level: BandLevel;
  /** CSS color used for the band chip and in figure animations. */
  color: string;
  /** Text color that stays readable on top of {@link BandInfo.color}. */
  textColor: string;
  /** Color name as printed on the set's insert, e.g. "Red". */
  colorName: LocalizedText;
  /** Approximate resistance, e.g. "2–7 kg" or "medium". */
  resistance: LocalizedText;
}

/**
 * One piece of equipment (or an anchor point) an exercise uses.
 * Discriminated by `kind`.
 */
export type EquipmentOption =
  | BandEquipment
  | { /** A barbell bar. */ kind: 'bar'; /** Bar weight in kilograms. */ weightKg: number }
  | { /** No equipment — body weight only. */ kind: 'bodyweight' }
  | { /** A chair (e.g. rear foot in Bulgarian split squat). */ kind: 'chair' }
  | { /** A sofa or table used as an incline support. */ kind: 'bench' }
  | { /** Door anchor in the upper part of a closed door. */ kind: 'doorAnchor' }
  | { /** Balcony column used as a band anchor (wrapped with a protective sleeve). */ kind: 'column' }
  | { /** Exercise mat. */ kind: 'mat' };

/** The `kind` discriminator of {@link EquipmentOption}. */
export type EquipmentKind = EquipmentOption['kind'];

/**
 * Resistance band usage.
 * - `combined: false` (default) — pick ONE band from `levels` (e.g. levels `[3, 4]` means "3–4").
 * - `combined: true` — use ALL listed bands together (e.g. `[4, 2]` means "4 + 2").
 */
export interface BandEquipment {
  kind: 'band';
  /** Band levels; meaning depends on {@link BandEquipment.combined}. */
  levels: BandLevel[];
  /** When true, the listed bands are stacked together for summed resistance. */
  combined?: boolean;
}

/**
 * A set of equipment used together for one way of doing an exercise.
 * Example: `[{kind:'band', levels:[2,3]}, {kind:'column'}]`.
 */
export type EquipmentSetup = EquipmentOption[];

/**
 * All acceptable ways to equip an exercise; the user picks one.
 * Example "none / band 3": `[[{kind:'bodyweight'}], [{kind:'band', levels:[3]}]]`.
 */
export type EquipmentAlternatives = EquipmentSetup[];
