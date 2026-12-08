import type { BandEquipment, BandLevel, EquipmentAlternatives, EquipmentOption } from '@/types';
import { BANDS } from '@/data';

/** Luminance below which a band color is treated as "dark" and gets a light contrast ring. */
export const DARK_BAND_LUMINANCE = 0.08;

/** Ring drawn around dark band colors so they stay visible on the dark UI. */
export const LIGHT_RING_COLOR = 'rgba(241, 245, 249, 0.9)';

/** Subtle ring drawn around light/saturated band colors (separates them from the surface). */
export const SUBTLE_RING_COLOR = 'rgba(255, 255, 255, 0.28)';

function channel(hex: string): number {
  const c = parseInt(hex, 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * WCAG relative luminance (0 = black, 1 = white) of a `#rgb` / `#rrggbb` color.
 * Returns `null` for anything that is not a hex color.
 * @example relativeLuminance('#ffffff') // 1
 */
export function relativeLuminance(color: string): number | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m || !m[1]) return null;
  let hex = m[1];
  if (hex.length === 3) hex = hex.split('').map((ch) => ch + ch).join('');
  const r = channel(hex.slice(0, 2));
  const g = channel(hex.slice(2, 4));
  const b = channel(hex.slice(4, 6));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * True when a band color is so dark it would disappear on the dark UI (e.g. black band 2).
 * Non-hex colors are treated as not dark.
 */
export function isDarkBandColor(color: string): boolean {
  const l = relativeLuminance(color);
  return l !== null && l < DARK_BAND_LUMINANCE;
}

/** Ring color to draw around a band swatch of the given fill color. */
export function bandRingColor(color: string): string {
  return isDarkBandColor(color) ? LIGHT_RING_COLOR : SUBTLE_RING_COLOR;
}

/**
 * Inline `box-shadow` for a band swatch: a 2px light ring for dark colors, a 1px subtle ring otherwise.
 */
export function bandRingShadow(color: string): string {
  return isDarkBandColor(color) ? `0 0 0 2px ${LIGHT_RING_COLOR}` : `0 0 0 1px ${SUBTLE_RING_COLOR}`;
}

/**
 * Inline inset `box-shadow` drawing a left accent stripe in a band color (`width` px wide).
 * Dark colors get an extra light edge so the stripe stays visible.
 */
export function bandStripeShadow(color: string, width = 6): string {
  const stripe = `inset ${width}px 0 0 ${color}`;
  return isDarkBandColor(color) ? `${stripe}, inset ${width + 2}px 0 0 ${LIGHT_RING_COLOR}` : stripe;
}

/** Narrow an equipment option to a band. */
export function isBand(option: EquipmentOption): option is BandEquipment {
  return option.kind === 'band';
}

/** All band options across all alternatives, in order. */
export function bandOptions(equipment: EquipmentAlternatives): BandEquipment[] {
  return equipment.flatMap((setup) => setup.filter(isBand));
}

/** True when at least one alternative uses a band. */
export function hasBand(equipment: EquipmentAlternatives): boolean {
  return bandOptions(equipment).some((b) => b.levels.length > 0);
}

/** First band level mentioned in the equipment (used for the row accent color), or `null`. */
export function firstBandLevel(equipment: EquipmentAlternatives): BandLevel | null {
  for (const band of bandOptions(equipment)) {
    const level = band.levels[0];
    if (level !== undefined) return level;
  }
  return null;
}

/** Accessible label of one band level, e.g. "Band level 3 (medium)". */
export function bandChipLabel(level: BandLevel): string {
  return `Band level ${level} (${BANDS[level].resistance.en})`;
}

/** English color name of a band, e.g. "Blue"; `null` for placeholder names like "Level 3". */
export function bandColorName(level: BandLevel): string | null {
  const name = BANDS[level].colorName.en;
  return /^level\b/i.test(name.trim()) ? null : name;
}

/** One-line description, e.g. "Level 5 · Blue · very heavy" (color omitted when the data only has a placeholder name). */
export function bandLevelDescription(level: BandLevel): string {
  const band = BANDS[level];
  return [`Level ${level}`, bandColorName(level), band.resistance.en].filter(Boolean).join(' · ');
}

/**
 * Human-readable description of one band option.
 * @example describeBandOption({kind:'band', levels:[5,3], combined:true}) // "5 + 3 together"
 */
export function describeBandOption(band: BandEquipment): { headline: string; detail: string } {
  const [a, b] = band.levels;
  if (a === undefined) return { headline: 'Band', detail: '' };
  if (band.levels.length === 1) {
    return { headline: bandLevelDescription(a), detail: '' };
  }
  if (band.combined) {
    return {
      headline: `${band.levels.join(' + ')} together`,
      detail: band.levels.map(bandLevelDescription).join('  +  '),
    };
  }
  if (band.levels.length === 2 && b !== undefined) {
    return {
      headline: `Level ${a}–${b} · pick one`,
      detail: `${bandLevelDescription(a)}  –  ${bandLevelDescription(b)}`,
    };
  }
  return { headline: `Level ${band.levels.join(' / ')} · pick one`, detail: band.levels.map(bandLevelDescription).join(' / ') };
}
