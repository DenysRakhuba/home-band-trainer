import type { ReactNode } from 'react';
import type {
  BandLevel,
  Dose,
  EquipmentAlternatives,
  ExerciseId,
  LocalizedText,
  Program,
  TrainingPhase,
  WorkoutItem,
} from '@/types';
import { BANDS, getExercise } from '@/data';
import { bandStripeShadow, firstBandLevel, hasBand } from '@/lib/bands';
import { formatDose, localize, resolveItemForPhase } from '@/lib/format';
import { usePreferences } from '@/state/preferences';
import { testIds } from '@/testing/testIds';
import { EquipmentList } from './EquipmentList';
import { LocalizedName } from './LocalizedName';
import { PreviewButton } from './PreviewButton';

/** Details passed to `onPreview` when a row thumbnail is tapped. */
export interface PreviewRequest {
  /** Exercise to show. */
  exerciseId: ExerciseId;
  /** Equipment as prescribed for the current phase. */
  equipment: EquipmentAlternatives;
  /** Notes as prescribed for the current phase. */
  notes: LocalizedText[];
}

/** Props of {@link WorkoutTable}. */
export interface WorkoutTableProps {
  /** Workout rows. */
  items: WorkoutItem[];
  /** Program (for the early-phase set cap). */
  program: Pick<Program, 'earlySetsCap'>;
  /** Training phase to resolve sets / equipment / notes for. */
  phase: TrainingPhase;
  /** `cards` (phones) or a real `<table>` (≥640px). */
  layout: 'cards' | 'table';
  /** Thumbnail tapped. */
  onPreview: (request: PreviewRequest) => void;
  /** "Start here" tapped on a row. */
  onStartHere: (itemId: string) => void;
}

/** One exercise (a plain row or one superset part), normalised for rendering. */
interface Line {
  /** Test-id key: the item id, or `<itemId>-<partIndex>` for superset parts. */
  key: string;
  exerciseId: ExerciseId;
  dose: Dose;
  equipment: EquipmentAlternatives;
  notes: LocalizedText[];
}

interface Row {
  item: WorkoutItem;
  index: number;
  sets: number;
  lines: Line[];
  /** Superset-level notes. */
  rowNotes: LocalizedText[];
}

function buildRows(items: WorkoutItem[], program: Pick<Program, 'earlySetsCap'>, phase: TrainingPhase): Row[] {
  return items.map((item, index) => {
    const resolved = resolveItemForPhase(item, program, phase);
    if (item.kind === 'exercise') {
      return {
        item,
        index,
        sets: resolved.sets,
        rowNotes: [],
        lines: [
          {
            key: item.id,
            exerciseId: item.exerciseId,
            dose: item.dose,
            equipment: resolved.equipment ?? item.equipment,
            notes: resolved.notes,
          },
        ],
      };
    }
    return {
      item,
      index,
      sets: resolved.sets,
      rowNotes: resolved.notes,
      lines: item.parts.map((part, i) => ({
        key: `${item.id}-${i}`,
        exerciseId: part.exerciseId,
        dose: part.dose,
        equipment: part.equipment,
        notes: part.notes ? [part.notes] : [],
      })),
    };
  });
}

function Notes({ notes, testId }: { notes: LocalizedText[]; testId?: string }) {
  const { locale } = usePreferences();
  if (notes.length === 0) return null;
  return (
    <p data-testid={testId} lang={locale} className="text-xs leading-snug text-ink-muted">
      {notes.map((n) => localize(n, locale)).join(' · ')}
    </p>
  );
}

/** First band level of a row (across superset parts), or `null`. */
function rowBandLevel(row: Row): BandLevel | null {
  for (const line of row.lines) {
    const level = firstBandLevel(line.equipment);
    if (level !== null) return level;
  }
  return null;
}

/** Accent stripe (inset box-shadow) in the color of the row's first band, if any. */
function rowStripe(level: BandLevel | null, width: number): string | undefined {
  return level === null ? undefined : bandStripeShadow(BANDS[level].color, width);
}

/**
 * Equipment of one line. With bands: a dedicated "Band" block with big pills (plus any
 * secondary chips). Without bands: just the small neutral chips.
 */
function LineEquipment({ line, label = true }: { line: Line; label?: boolean }) {
  const list = <EquipmentList equipment={line.equipment} testId={testIds.overview.equipment(line.key)} />;
  if (!hasBand(line.equipment)) return list;
  return (
    <div data-testid={testIds.equipment.overviewBand(line.key)} className="flex items-start gap-2">
      {label && (
        <span aria-hidden="true" className="shrink-0 text-[0.6875rem] font-black uppercase leading-8 tracking-widest text-ink-muted">
          Band
        </span>
      )}
      {list}
    </div>
  );
}

function SupersetLabel() {
  return (
    <span className="inline-block rounded bg-accent/20 px-1.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wide text-accent">
      Superset
    </span>
  );
}

function StartHereButton({ row, onStartHere }: { row: Row; onStartHere: (id: string) => void }) {
  const first = row.lines[0];
  const name = first ? getExercise(first.exerciseId).name.en : '';
  return (
    <button
      type="button"
      aria-label={`Start from ${row.item.kind === 'superset' ? 'superset with ' : ''}${name}`}
      data-testid={testIds.overview.startHere(row.item.id)}
      onClick={() => onStartHere(row.item.id)}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-3 text-work hover:bg-work hover:text-accent-ink"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor">
        <path d="M7 4.5v15l12.5-7.5z" />
      </svg>
    </button>
  );
}

function SetsBadge({ row }: { row: Row }) {
  return (
    <span data-testid={testIds.overview.sets(row.item.id)} aria-label={`${row.sets} ${row.item.kind === 'superset' ? 'rounds' : 'sets'}`}>
      {row.sets}
    </span>
  );
}

function CardRow({ row, onPreview, onStartHere }: { row: Row } & Pick<WorkoutTableProps, 'onPreview' | 'onStartHere'>) {
  const superset = row.item.kind === 'superset';
  const bandLevel = rowBandLevel(row);
  const stripe = rowStripe(bandLevel, 6);
  return (
    <div
      role="row"
      data-testid={testIds.overview.row(row.item.id)}
      data-band-level={bandLevel ?? undefined}
      className={`rounded-xl border bg-surface-2 p-3 ${stripe ? 'pl-4' : ''} ${superset ? 'border-accent/40' : 'border-transparent'}`}
      style={stripe ? { boxShadow: stripe } : undefined}
    >
      <div className="flex items-start gap-3">
        <span role="cell" className="w-5 shrink-0 pt-1 text-sm font-bold tabular-nums text-ink-muted">
          {row.index + 1}
        </span>
        <div role="cell" className="min-w-0 flex-1 space-y-3">
          {superset && (
            <div className="flex items-center gap-2">
              <SupersetLabel />
              <span className="text-sm text-ink-muted">
                <SetsBadge row={row} /> rounds
              </span>
            </div>
          )}
          {row.lines.map((line) => (
            <div key={line.key} className="flex items-start gap-3">
              <PreviewButton
                exerciseId={line.exerciseId}
                testId={testIds.overview.preview(line.key)}
                onOpen={() => onPreview({ exerciseId: line.exerciseId, equipment: line.equipment, notes: line.notes })}
              />
              <div className="min-w-0 flex-1">
                <LocalizedName text={getExercise(line.exerciseId).name} testId={testIds.overview.name(line.key)} />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  {!superset && (
                    <span className="font-semibold text-ink">
                      <SetsBadge row={row} /> ×
                    </span>
                  )}
                  <span data-testid={testIds.overview.dose(line.key)} className="font-semibold text-ink">
                    {formatDose(line.dose)}
                  </span>
                  {!hasBand(line.equipment) && <LineEquipment line={line} />}
                </div>
                {hasBand(line.equipment) && (
                  <div className="mb-1 mt-1.5">
                    <LineEquipment line={line} />
                  </div>
                )}
                <Notes notes={line.notes} testId={testIds.overview.notes(line.key)} />
              </div>
            </div>
          ))}
          <Notes notes={row.rowNotes} testId={superset ? testIds.overview.notes(row.item.id) : undefined} />
        </div>
        <span role="cell" className="shrink-0">
          <StartHereButton row={row} onStartHere={onStartHere} />
        </span>
      </div>
    </div>
  );
}

function Stack({ row, render }: { row: Row; render: (line: Line) => ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {row.lines.map((line) => (
        <div key={line.key} className="flex min-h-14 items-center">
          {render(line)}
        </div>
      ))}
    </div>
  );
}

function TableRow({ row, onPreview, onStartHere }: { row: Row } & Pick<WorkoutTableProps, 'onPreview' | 'onStartHere'>) {
  const superset = row.item.kind === 'superset';
  const bandLevel = rowBandLevel(row);
  const stripe = rowStripe(bandLevel, 5);
  return (
    <tr data-testid={testIds.overview.row(row.item.id)} data-band-level={bandLevel ?? undefined} className="border-t border-surface-3 align-top">
      <td className="py-3 pl-3 pr-2 text-sm font-bold tabular-nums text-ink-muted" style={stripe ? { boxShadow: stripe } : undefined}>
        {row.index + 1}
      </td>
      <td className="px-2 py-3">
        <Stack
          row={row}
          render={(line) => (
            <PreviewButton
              exerciseId={line.exerciseId}
              testId={testIds.overview.preview(line.key)}
              onOpen={() => onPreview({ exerciseId: line.exerciseId, equipment: line.equipment, notes: line.notes })}
            />
          )}
        />
      </td>
      <td className="px-2 py-3">
        {superset && <SupersetLabel />}
        <Stack
          row={row}
          render={(line) => (
            <div>
              <LocalizedName text={getExercise(line.exerciseId).name} testId={testIds.overview.name(line.key)} />
              <Notes notes={line.notes} testId={testIds.overview.notes(line.key)} />
            </div>
          )}
        />
        <Notes notes={row.rowNotes} testId={superset ? testIds.overview.notes(row.item.id) : undefined} />
      </td>
      <td className="px-2 py-3 font-semibold tabular-nums">
        <div className="flex min-h-14 items-center">
          <SetsBadge row={row} />
        </div>
      </td>
      <td className="px-2 py-3 font-semibold">
        <Stack row={row} render={(line) => <span data-testid={testIds.overview.dose(line.key)}>{formatDose(line.dose)}</span>} />
      </td>
      <td className="px-2 py-3">
        <Stack row={row} render={(line) => <LineEquipment line={line} label={false} />} />
      </td>
      <td className="px-2 py-3">
        <div className="flex min-h-14 items-center">
          <StartHereButton row={row} onStartHere={onStartHere} />
        </div>
      </td>
    </tr>
  );
}

/**
 * The workout's exercise table. On phones renders accessible card-rows (`role="table"`),
 * on wider screens a real `<table>`. Supersets are one row with stacked parts.
 * Sets, equipment and notes are resolved for the given training phase.
 */
export function WorkoutTable({ items, program, phase, layout, onPreview, onStartHere }: WorkoutTableProps) {
  const rows = buildRows(items, program, phase);

  if (layout === 'cards') {
    return (
      <div role="table" aria-label="Exercises" data-testid={testIds.overview.table} className="flex flex-col gap-2">
        {rows.map((row) => (
          <CardRow key={row.item.id} row={row} onPreview={onPreview} onStartHere={onStartHere} />
        ))}
      </div>
    );
  }

  return (
    <table data-testid={testIds.overview.table} aria-label="Exercises" className="w-full border-collapse text-left">
      <thead className="text-xs uppercase tracking-wide text-ink-muted">
        <tr>
          <th scope="col" className="py-2 pl-3 pr-2 font-semibold">#</th>
          <th scope="col" className="px-2 py-2 font-semibold">Preview</th>
          <th scope="col" className="px-2 py-2 font-semibold">Exercise</th>
          <th scope="col" className="px-2 py-2 font-semibold">Sets</th>
          <th scope="col" className="px-2 py-2 font-semibold">Reps / time</th>
          <th scope="col" className="px-2 py-2 font-semibold">Equipment</th>
          <th scope="col" className="px-2 py-2 font-semibold"><span className="sr-only">Start here</span></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <TableRow key={row.item.id} row={row} onPreview={onPreview} onStartHere={onStartHere} />
        ))}
      </tbody>
    </table>
  );
}
