import { Fragment } from 'react';
import type { BandEquipment, BandLevel } from '@/types';
import { BANDS } from '@/data';
import { testIds } from '@/testing/testIds';
import { bandChipLabel, bandRingShadow, isDarkBandColor, LIGHT_RING_COLOR, SUBTLE_RING_COLOR } from '@/lib/bands';
import { describeEquipmentOption } from '@/lib/format';

/** Visual size of a band pill: `md` 32px (lists), `lg` 48px, `xl` 56px (callouts). */
export type BandChipSize = 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<BandChipSize, string> = {
  md: 'h-8 min-w-8 px-2.5 text-base gap-1',
  lg: 'h-12 min-w-12 px-3 text-2xl gap-1.5',
  xl: 'h-14 min-w-14 px-4 text-3xl gap-1.5',
};

/** Small "loop band" glyph (an elongated ring). */
function LoopIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" strokeWidth="2.2">
      <ellipse cx="8" cy="8" rx="6" ry="4.2" />
    </svg>
  );
}

/** Props of {@link BandChip}. */
export interface BandChipProps {
  /** Band level 1–5. */
  level: BandLevel;
  /** Pill size; defaults to `md` (32px tall). */
  size?: BandChipSize;
  /** Show the small loop-band glyph before the number. Defaults to true for `md`. */
  icon?: boolean;
}

/**
 * Color-filled pill showing a band level, e.g. "3", labelled "Band level 3 (medium)".
 * Dark band colors (e.g. black) get a 2px light ring so they stay visible on the dark UI.
 * Carries `data-testid="band-chip-<level>"`.
 */
export function BandChip({ level, size = 'md', icon }: BandChipProps) {
  const band = BANDS[level];
  const label = bandChipLabel(level);
  const showIcon = icon ?? size === 'md';
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      data-testid={testIds.equipment.bandChip(level)}
      data-dark={isDarkBandColor(band.color) || undefined}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-black tabular-nums leading-none ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: band.color, color: band.textColor, boxShadow: bandRingShadow(band.color) }}
    >
      {showIcon && <LoopIcon />}
      {level}
    </span>
  );
}

/** Props of {@link CombinedBandPill}. */
export interface CombinedBandPillProps {
  /** Levels used together, e.g. `[5, 3]`. */
  levels: BandLevel[];
  /** Pill size; defaults to `md`. */
  size?: BandChipSize;
}

const SEGMENT_CLASSES: Record<BandChipSize, string> = {
  md: 'h-8 min-w-10 px-3 text-base',
  lg: 'h-12 min-w-14 px-4 text-2xl',
  xl: 'h-14 min-w-16 px-5 text-3xl',
};

const PLUS_CLASSES: Record<BandChipSize, string> = {
  md: 'h-5 w-5 -mx-2.5 text-sm',
  lg: 'h-7 w-7 -mx-3.5 text-lg',
  xl: 'h-8 w-8 -mx-4 text-xl',
};

/**
 * Bands stacked together (e.g. 5 + 3) as ONE pill split into colored segments with a "+" badge
 * on each seam. Each segment carries `band-chip-<level>`; text content reads "5+3".
 */
export function CombinedBandPill({ levels, size = 'md' }: CombinedBandPillProps) {
  const anyDark = levels.some((l) => isDarkBandColor(BANDS[l].color));
  const label = `Bands ${levels.join(' + ')} together`;
  return (
    <span
      role="group"
      aria-label={label}
      title={label}
      className="inline-flex shrink-0 items-center overflow-hidden rounded-full"
      style={{ boxShadow: anyDark ? `0 0 0 2px ${LIGHT_RING_COLOR}` : `0 0 0 1px ${SUBTLE_RING_COLOR}` }}
    >
      {levels.map((level, i) => {
        const band = BANDS[level];
        return (
          <Fragment key={`${level}-${i}`}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`relative z-10 flex shrink-0 items-center justify-center rounded-full bg-surface font-black text-ink ring-2 ring-ink/80 ${PLUS_CLASSES[size]}`}
              >
                +
              </span>
            )}
            <span
              role="img"
              aria-label={bandChipLabel(level)}
              data-testid={testIds.equipment.bandChip(level)}
              className={`inline-flex items-center justify-center font-black tabular-nums leading-none ${SEGMENT_CLASSES[size]}`}
              style={{ backgroundColor: band.color, color: band.textColor }}
            >
              {level}
            </span>
          </Fragment>
        );
      })}
    </span>
  );
}

/** Props of {@link BandOptionPills}. */
export interface BandOptionPillsProps {
  /** One band equipment option (single, range or combined). */
  band: BandEquipment;
  /** Pill size; defaults to `md`. */
  size?: BandChipSize;
}

/**
 * Renders one band option: a single pill, a range as two pills joined by "–",
 * or combined bands as one segmented pill.
 */
export function BandOptionPills({ band, size = 'md' }: BandOptionPillsProps) {
  if (band.combined && band.levels.length > 1) return <CombinedBandPill levels={band.levels} size={size} />;
  const joiner = band.levels.length === 2 ? '–' : '/';
  return (
    <span className="inline-flex items-center gap-1.5" title={describeEquipmentOption(band)}>
      {band.levels.map((level, i) => (
        <Fragment key={`${level}-${i}`}>
          {i > 0 && (
            <span aria-hidden="true" className={`font-black text-ink ${size === 'md' ? 'text-base' : 'text-2xl'}`}>
              {joiner}
            </span>
          )}
          <BandChip level={level} size={size} />
        </Fragment>
      ))}
    </span>
  );
}
