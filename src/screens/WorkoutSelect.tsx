import { useId, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { isProfileId, PROFILE_LABELS, WORKOUT_IDS } from '@/types';
import { getProgram } from '@/data';
import { AppHeader } from '@/components/AppHeader';
import { PhaseToggle } from '@/components/PhaseToggle';
import { estimateWorkoutMinutes, localize } from '@/lib/format';
import { usePreferences } from '@/state/preferences';
import { paths } from '@/routes';
import { testIds } from '@/testing/testIds';

/** Workout picker (`/:profile`): Workout A / B cards, training phase, program rules. */
export default function WorkoutSelect() {
  const { profile } = useParams();
  const { locale, trainingPhase } = usePreferences();
  const [rulesOpen, setRulesOpen] = useState(false);
  const rulesId = useId();

  if (!isProfileId(profile)) return <Navigate to={paths.home()} replace />;
  const program = getProgram(profile);
  const setting = localize(program.setting, locale);

  return (
    <>
      <AppHeader title={PROFILE_LABELS[profile]} backTo={paths.home()} />
      <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
        {setting && (
          <p data-testid={testIds.workoutSelect.setting} className="text-sm text-ink-muted" lang={locale}>
            {setting}
          </p>
        )}

        <PhaseToggle testId={testIds.workoutSelect.phaseToggle} optionTestId={testIds.workoutSelect.phaseOption} />

        {WORKOUT_IDS.map((id) => {
          const workout = program.workouts[id];
          const minutes = estimateWorkoutMinutes(workout, program, trainingPhase);
          return (
            <Link
              key={id}
              to={paths.overview(profile, id)}
              data-testid={testIds.workoutSelect.option(id)}
              className="flex min-h-28 items-center justify-between gap-4 rounded-2xl bg-surface-2 p-5 ring-1 ring-surface-3 transition hover:ring-accent active:scale-[0.98]"
            >
              <span className="flex flex-col gap-1">
                <span className="text-2xl font-black">Workout {id}</span>
                <span className="text-sm text-ink-muted">
                  {workout.items.length} {workout.items.length === 1 ? 'exercise' : 'exercises'} · ~{minutes} min
                </span>
              </span>
              <span aria-hidden="true" className="text-3xl text-accent">
                ›
              </span>
            </Link>
          );
        })}

        {program.notes.length > 0 && (
          <section className="rounded-xl bg-surface-2">
            <h2>
              <button
                type="button"
                aria-expanded={rulesOpen}
                aria-controls={rulesId}
                data-testid={testIds.workoutSelect.rulesToggle}
                onClick={() => setRulesOpen((o) => !o)}
                className="flex min-h-12 w-full items-center justify-between px-4 text-left font-semibold"
              >
                Rules &amp; safety
                <span aria-hidden="true" className={`text-ink-muted transition-transform ${rulesOpen ? 'rotate-180' : ''}`}>
                  ▾
                </span>
              </button>
            </h2>
            {rulesOpen && (
              <ul id={rulesId} data-testid={testIds.workoutSelect.rules} lang={locale} className="list-disc space-y-2 px-4 pb-4 pl-8 text-sm text-ink-muted">
                {program.notes.map((note, i) => (
                  <li key={i}>{localize(note, locale)}</li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
    </>
  );
}
