import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { TrainingPhase } from '@/types';
import { PreferencesProvider } from '@/state/preferences';
import { routes } from '@/routes';
import { testIds } from '@/testing/testIds';
import WorkoutOverview from './WorkoutOverview';
import WorkoutSelect from './WorkoutSelect';

vi.mock('@/data', async (importActual) => {
  const actual = await importActual<typeof import('@/data')>();
  const { fixtureProgram, fixtureExercise } = await import('@/lib/__fixtures__/program');
  return {
    ...actual,
    getProgram: () => fixtureProgram,
    getWorkout: (_profile: string, id: 'A' | 'B') => fixtureProgram.workouts[id],
    getExercise: fixtureExercise,
  };
});

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname + location.search}</div>;
}

function renderAt(path: string, phase: TrainingPhase = 'regular') {
  return render(
    <PreferencesProvider initial={{ trainingPhase: phase, locale: 'en' }}>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path={routes.home} element={<div>home</div>} />
          <Route path={routes.workouts} element={<WorkoutSelect />} />
          <Route path={routes.overview} element={<WorkoutOverview />} />
          <Route path={routes.session} element={<div>session</div>} />
        </Routes>
        <LocationProbe />
      </MemoryRouter>
    </PreferencesProvider>,
  );
}

describe('WorkoutOverview', () => {
  beforeEach(() => window.localStorage.clear());

  it('renders a row per item with test ids', () => {
    renderAt('/male/A');
    const table = screen.getByTestId(testIds.overview.table);
    expect(table).toHaveAttribute('role', 'table');
    for (const id of ['fx-A-1', 'fx-A-2', 'fx-A-3']) {
      expect(within(table).getByTestId(testIds.overview.row(id))).toBeInTheDocument();
      expect(screen.getByTestId(testIds.overview.sets(id))).toBeInTheDocument();
      expect(screen.getByTestId(testIds.overview.startHere(id))).toBeInTheDocument();
    }
    expect(screen.getByTestId(testIds.overview.name('fx-A-1'))).toHaveTextContent('EN band-squat');
    expect(screen.getByTestId(testIds.overview.dose('fx-A-1'))).toHaveTextContent('10–15 reps');
    expect(screen.getByTestId(testIds.overview.equipment('fx-A-1'))).toHaveTextContent('4+2');
    expect(screen.getByTestId(testIds.overview.notes('fx-A-1'))).toHaveTextContent('Pause at the bottom');
  });

  it('renders a superset as one row with stacked parts', () => {
    renderAt('/male/A');
    const row = screen.getByTestId(testIds.overview.row('fx-A-3'));
    expect(within(row).getByText('Superset')).toBeInTheDocument();
    expect(within(row).getByTestId(testIds.overview.name('fx-A-3-0'))).toHaveTextContent('EN band-biceps-curl');
    expect(within(row).getByTestId(testIds.overview.name('fx-A-3-1'))).toHaveTextContent('EN plank');
    expect(within(row).getByTestId(testIds.overview.preview('fx-A-3-1'))).toBeInTheDocument();
    expect(within(row).getByTestId(testIds.overview.dose('fx-A-3-1'))).toHaveTextContent('40–60 s');
  });

  it('phase toggle changes set counts, equipment and notes', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    expect(screen.getByTestId(testIds.overview.sets('fx-A-1'))).toHaveTextContent('4');
    expect(screen.getByTestId(testIds.overview.sets('fx-A-3'))).toHaveTextContent('3');
    expect(screen.getByTestId(testIds.overview.equipment('fx-A-2'))).toHaveTextContent('3');

    await user.click(screen.getByTestId(testIds.overview.phaseOption('early')));
    expect(screen.getByTestId(testIds.overview.phaseOption('early'))).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId(testIds.overview.sets('fx-A-1'))).toHaveTextContent('2');
    expect(screen.getByTestId(testIds.overview.sets('fx-A-2'))).toHaveTextContent('3');
    expect(screen.getByTestId(testIds.overview.sets('fx-A-3'))).toHaveTextContent('2');
    expect(screen.getByTestId(testIds.overview.equipment('fx-A-2'))).toHaveTextContent('Bodyweight');
    expect(screen.getByTestId(testIds.overview.notes('fx-A-2'))).toHaveTextContent('No band in weeks 1–2');
  });

  it('opens and closes the exercise modal', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    const preview = screen.getByTestId(testIds.overview.preview('fx-A-1'));
    await user.click(preview);
    const dialog = screen.getByRole('dialog', { name: /EN band-squat/ });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('data-testid', testIds.exerciseModal.dialog);
    expect(within(dialog).getByTestId(testIds.exerciseModal.figure)).toBeInTheDocument();
    const cues = within(dialog).getByTestId(testIds.exerciseModal.cues);
    expect(within(cues).getAllByRole('listitem')).toHaveLength(2);
    expect(within(dialog).getByTestId(testIds.exerciseModal.notes)).toHaveTextContent('Pause at the bottom');
    expect(screen.getByTestId(testIds.exerciseModal.close)).toHaveFocus();

    await user.click(screen.getByTestId(testIds.exerciseModal.close));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(preview).toHaveFocus();

    await user.click(preview);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows cues in the global locale', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    await user.click(screen.getByTestId(testIds.app.langOption('uk')));
    await user.click(screen.getByTestId(testIds.overview.preview('fx-A-1')));
    expect(screen.getByTestId(testIds.exerciseModal.cues)).toHaveTextContent('Підказка 1 band-squat');
    expect(screen.getByTestId(testIds.exerciseModal.title)).toHaveTextContent('UK band-squat');
  });

  it('lists warm-up and stretching and previews routine steps', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    await user.click(screen.getByTestId(testIds.overview.routineToggle('warmup')));
    expect(screen.getByTestId(testIds.overview.routineStep('warmup', 1))).toHaveTextContent('15 reps');
    await user.click(screen.getByTestId(testIds.overview.routinePreview('warmup', 1)));
    expect(screen.getByRole('dialog', { name: /EN band-pull-apart/ })).toBeInTheDocument();
    expect(screen.getByTestId(testIds.overview.routine('stretch'))).toHaveTextContent('Stretching (5 min)');
  });

  it('starts the workout with the toggles', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    const warm = screen.getByTestId(testIds.overview.warmUpToggle);
    expect(warm).toHaveAttribute('aria-pressed', 'true');
    await user.click(warm);
    expect(warm).toHaveAttribute('aria-pressed', 'false');
    await user.click(screen.getByTestId(testIds.overview.startWorkout));
    expect(screen.getByTestId('location')).toHaveTextContent('/male/A/session?warmup=0&cooldown=1');
  });

  it('starts from a row', async () => {
    const user = userEvent.setup();
    renderAt('/male/A');
    await user.click(screen.getByTestId(testIds.overview.startHere('fx-A-2')));
    expect(screen.getByTestId('location')).toHaveTextContent('/male/A/session?start=fx-A-2&warmup=0');
  });

  it('uses a real table on wide screens', () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: true,
      media: q,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      renderAt('/male/A');
      const table = screen.getByRole('table', { name: 'Exercises' });
      expect(table.tagName).toBe('TABLE');
      expect(within(table).getByTestId(testIds.overview.row('fx-A-3'))).toBeInTheDocument();
      expect(within(table).getByRole('columnheader', { name: 'Equipment' })).toBeInTheDocument();
    } finally {
      window.matchMedia = original;
    }
  });

  it('redirects an invalid workout to the workout picker', () => {
    renderAt('/male/C');
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/male$/);
  });
});

describe('WorkoutSelect', () => {
  beforeEach(() => window.localStorage.clear());

  it('redirects an invalid profile home', () => {
    renderAt('/nobody');
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
  });

  it('shows workout cards, phase toggle and rules', async () => {
    const user = userEvent.setup();
    renderAt('/male');
    expect(screen.getByTestId(testIds.workoutSelect.option('A'))).toHaveTextContent('3 exercises');
    expect(screen.getByTestId(testIds.workoutSelect.option('B'))).toHaveTextContent('0 exercises');
    expect(screen.getByTestId(testIds.workoutSelect.setting)).toHaveTextContent('Balcony');
    await user.click(screen.getByTestId(testIds.workoutSelect.rulesToggle));
    expect(screen.getByTestId(testIds.workoutSelect.rules)).toHaveTextContent('Stop if it hurts');
    await user.click(screen.getByTestId(testIds.workoutSelect.phaseOption('early')));
    expect(screen.getByTestId(testIds.workoutSelect.phaseOption('early'))).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByTestId(testIds.workoutSelect.option('A')));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/male\/A$/);
  });
});
