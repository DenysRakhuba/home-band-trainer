import { Fragment } from 'react';
import type { EquipmentAlternatives, EquipmentOption, EquipmentSetup } from '@/types';
import { BANDS } from '@/data';
import { testIds } from '@/testing/testIds';
import { describeBandOption, firstBandLevel, hasBand, isBand, isDarkBandColor } from '@/lib/bands';
import { describeEquipmentOption, visibleSetup } from '@/lib/format';
import { BandOptionPills } from './BandChip';

/** Props of {@link BandCallout}. */
export interface BandCalloutProps {
  /** Equipment alternatives of the current exercise. */
  equipment: EquipmentAlternatives;
  /** `data-testid` of the card; defaults to `testIds.equipment.bandCallout`. */
  testId?: string;
  /** `lg` (session player, 56px swatches) or `md` (modal, 48px swatches). Defaults to `lg`. */
  size?: 'lg' | 'md';
}

function setupExtras(setup: EquipmentSetup): string {
  const others = visibleSetup(setup).filter((o: EquipmentOption) => !isBand(o));
  return others.length > 0 ? `with ${others.map(describeEquipmentOption).join(', ')}` : '';
}

function BandSetupRow({ setup, size }: { setup: EquipmentSetup; size: 'lg' | 'md' }) {
  const bands = setup.filter(isBand);
  const extras = setupExtras(setup);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex flex-wrap items-center gap-3">
        {bands.map((band, i) => (
          <BandOptionPills key={i} band={band} size={size === 'lg' ? 'xl' : 'lg'} />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        {bands.map((band, i) => {
          const d = describeBandOption(band);
          return (
            <Fragment key={i}>
              <p className={`font-bold leading-tight text-ink ${size === 'lg' ? 'text-lg' : 'text-base'}`}>{d.headline}</p>
              {d.detail && <p className="text-sm leading-snug text-ink-muted">{d.detail}</p>}
            </Fragment>
          );
        })}
        {extras && <p className="text-sm leading-snug text-ink-muted">{extras}</p>}
      </div>
    </div>
  );
}

function OrDivider() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-ink-muted">
      <span className="h-px flex-1 bg-surface-3" />
      or
      <span className="h-px flex-1 bg-surface-3" />
    </div>
  );
}

/**
 * Large card answering "which band do I grab?" during a workout: a "BAND" label, big color
 * swatches with level numbers, and the level / color / resistance in words
 * (e.g. "Level 5 · Blue · very heavy", "5 + 3 together"). Alternatives are separated by "or";
 * non-band alternatives (e.g. bodyweight) are listed as a muted "or …" line.
 * Renders `null` when no alternative uses a band.
 */
export function BandCallout({ equipment, testId = testIds.equipment.bandCallout, size = 'lg' }: BandCalloutProps) {
  if (!hasBand(equipment)) return null;
  const bandSetups = equipment.filter((setup) => setup.some((o) => isBand(o) && o.levels.length > 0));
  const otherSetups = equipment.filter((setup) => !bandSetups.includes(setup));
  const accent = firstBandLevel(equipment);
  const accentColor = accent && !isDarkBandColor(BANDS[accent].color) ? BANDS[accent].color : undefined;
  const ariaLabel = `Band: ${bandSetups
    .map((setup) => setup.filter(isBand).map((b) => describeBandOption(b).headline).join(', '))
    .join(', or ')}`;

  return (
    <section
      aria-label={ariaLabel}
      data-testid={testId}
      className={`rounded-2xl border border-surface-3 bg-surface-2 text-left ${size === 'lg' ? 'p-4' : 'p-3'}`}
      style={accentColor ? { borderTopColor: accentColor, borderTopWidth: 4 } : undefined}
    >
      <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-ink-muted">Band</p>
      <div className="flex flex-col gap-3">
        {bandSetups.map((setup, i) => (
          <Fragment key={i}>
            {i > 0 && <OrDivider />}
            <BandSetupRow setup={setup} size={size} />
          </Fragment>
        ))}
        {otherSetups.length > 0 && (
          <p className="text-sm text-ink-muted">
            <span className="font-bold uppercase">or</span>{' '}
            {otherSetups.map((setup) => visibleSetup(setup).map(describeEquipmentOption).join(' with ')).join(', or ')}
          </p>
        )}
      </div>
    </section>
  );
}
