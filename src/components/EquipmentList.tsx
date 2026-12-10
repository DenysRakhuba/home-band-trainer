import { Fragment } from 'react';
import type { EquipmentAlternatives, EquipmentOption } from '@/types';
import { testIds } from '@/testing/testIds';
import { describeEquipment, EQUIPMENT_LABELS, visibleSetup } from '@/lib/format';
import { BandOptionPills, type BandChipSize } from './BandChip';

/** Props of {@link EquipmentList}. */
export interface EquipmentListProps {
  /** Alternatives; each is a set of items used together. */
  equipment: EquipmentAlternatives;
  /** `data-testid` of the wrapper. */
  testId?: string;
  /** Extra classes. */
  className?: string;
  /** Size of band pills; defaults to `md` (32px). */
  bandSize?: BandChipSize;
}

/** Visible "or" between alternatives. */
export function OrSeparator() {
  return (
    <span aria-hidden="true" className="px-0.5 text-xs font-bold uppercase tracking-wide text-ink-muted">
      or
    </span>
  );
}

/** Small neutral chip for non-band equipment (visually secondary to band pills). */
export function EquipmentChip({ option }: { option: Exclude<EquipmentOption, { kind: 'band' }> }) {
  const label = option.kind === 'bar' ? `Bar ${option.weightKg} kg` : EQUIPMENT_LABELS[option.kind];
  return (
    <span
      data-testid={testIds.equipment.chip(option.kind)}
      className="inline-flex h-6 items-center whitespace-nowrap rounded-full border border-surface-3 bg-surface-2 px-2 text-xs font-medium text-ink-muted"
    >
      {label}
    </span>
  );
}

function Option({ option, bandSize }: { option: EquipmentOption; bandSize: BandChipSize }) {
  if (option.kind === 'band') return <BandOptionPills band={option} size={bandSize} />;
  return <EquipmentChip option={option} />;
}

/**
 * Renders equipment alternatives: alternatives separated by "or", bands as large color-filled
 * pills (a range "3–4", combined "4+2" as one segmented pill), other items as small neutral chips.
 * The mat is hidden when other equipment is used alongside it. The wrapper carries a plain-text aria-label.
 */
export function EquipmentList({ equipment, testId, className = '', bandSize = 'md' }: EquipmentListProps) {
  if (equipment.length === 0) return null;
  return (
    <span
      role="group"
      aria-label={`Equipment: ${describeEquipment(equipment)}`}
      data-testid={testId}
      className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1.5 ${className}`}
    >
      {equipment.map((setup, i) => (
        <Fragment key={i}>
          {i > 0 && <OrSeparator />}
          <span className="inline-flex flex-wrap items-center gap-1.5">
            {visibleSetup(setup).map((opt, j) => (
              <Option key={j} option={opt} bandSize={bandSize} />
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
