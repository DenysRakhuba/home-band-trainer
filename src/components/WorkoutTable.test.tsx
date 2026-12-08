import { render, screen, within } from '@testing-library/react';
import type { WorkoutItem } from '@/types';
import { PreferencesProvider } from '@/state/preferences';
import { testIds } from '@/testing/testIds';
import { WorkoutTable } from './WorkoutTable';

vi.mock('@/data', async (importActual) => {
  const actual = await importActual<typeof import('@/data')>();
  const { fixtureExercise } = await import('@/lib/__fixtures__/program');
  return { ...actual, getExercise: fixtureExercise };
});

// The figure library is not under test here; keep this suite independent of it.
vi.mock('@/figure', () => ({
  ExerciseFigure: ({ title }: { title: string }) => <svg role="img" aria-label={title} />,
}));

const items: WorkoutItem[] = [
  {
    kind: 'exercise',
    id: 'r1',
    exerciseId: 'band-squat',
    sets: 3,
    dose: { kind: 'reps', min: 10, max: 12 },
    equipment: [[{ kind: 'band', levels: [5] }], [{ kind: 'band', levels: [4, 2], combined: true }]],
  },
  {
    kind: 'exercise',
    id: 'r2',
    exerciseId: 'push-up',
    sets: 3,
    dose: { kind: 'reps', min: 8, max: 12 },
    equipment: [[{ kind: 'bodyweight' }, { kind: 'mat' }]],
  },
  {
    kind: 'superset',
    id: 'r3',
    sets: 3,
    parts: [
      { exerciseId: 'band-biceps-curl', dose: { kind: 'reps', min: 12, max: 12 }, equipment: [[{ kind: 'band', levels: [2] }]] },
      { exerciseId: 'band-pull-apart', dose: { kind: 'reps', min: 15, max: 15 }, equipment: [[{ kind: 'band', levels: [1] }]] },
    ],
  },
];

function renderTable(layout: 'cards' | 'table') {
  return render(
    <PreferencesProvider initial={{ locale: 'en', trainingPhase: 'regular' }}>
      <WorkoutTable items={items} program={{ earlySetsCap: 2 }} phase="regular" layout={layout} onPreview={() => {}} onStartHere={() => {}} />
    </PreferencesProvider>,
  );
}

describe.each(['cards', 'table'] as const)('WorkoutTable band display (%s)', (layout) => {
  beforeEach(() => window.localStorage.clear());

  it('shows a dedicated band block with band-chip ids inside the equipment wrapper', () => {
    renderTable(layout);
    const block = screen.getByTestId(testIds.equipment.overviewBand('r1'));
    const equipment = within(block).getByTestId(testIds.overview.equipment('r1'));
    for (const level of [5, 4, 2]) {
      expect(within(equipment).getByTestId(testIds.equipment.bandChip(level))).toBeInTheDocument();
    }
    expect(equipment).toHaveTextContent(/5\s*or\s*4\+2/);
  });

  it('marks rows with the first band level for the accent stripe', () => {
    renderTable(layout);
    expect(screen.getByTestId(testIds.overview.row('r1'))).toHaveAttribute('data-band-level', '5');
    expect(screen.getByTestId(testIds.overview.row('r3'))).toHaveAttribute('data-band-level', '2');
    expect(screen.getByTestId(testIds.overview.row('r2'))).not.toHaveAttribute('data-band-level');
  });

  it('shows no band block for bodyweight rows', () => {
    renderTable(layout);
    expect(screen.queryByTestId(testIds.equipment.overviewBand('r2'))).not.toBeInTheDocument();
    expect(screen.getByTestId(testIds.overview.equipment('r2'))).toHaveTextContent('Bodyweight');
  });

  it('gives each superset part its own bands', () => {
    renderTable(layout);
    expect(within(screen.getByTestId(testIds.equipment.overviewBand('r3-0'))).getByTestId(testIds.equipment.bandChip(2))).toBeInTheDocument();
    expect(within(screen.getByTestId(testIds.equipment.overviewBand('r3-1'))).getByTestId(testIds.equipment.bandChip(1))).toBeInTheDocument();
  });
});
