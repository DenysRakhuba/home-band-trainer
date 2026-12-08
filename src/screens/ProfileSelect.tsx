import { Link } from 'react-router-dom';
import { PROFILE_IDS, PROFILE_LABELS } from '@/types';
import { getProgram } from '@/data';
import { AppHeader } from '@/components/AppHeader';
import { localize } from '@/lib/format';
import { usePreferences } from '@/state/preferences';
import { paths } from '@/routes';
import { testIds } from '@/testing/testIds';

/** Home screen (`/`): pick the Male or Female program. */
export default function ProfileSelect() {
  const { locale } = usePreferences();
  return (
    <>
      <AppHeader title="Band Trainer" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 p-4">
        <p className="text-ink-muted">Choose a program</p>
        {PROFILE_IDS.map((profile) => {
          const program = getProgram(profile);
          const setting = localize(program.setting, locale);
          return (
            <Link
              key={profile}
              to={paths.workouts(profile)}
              data-testid={testIds.profile.option(profile)}
              className="flex min-h-32 flex-col justify-center gap-1 rounded-2xl bg-surface-2 p-5 ring-1 ring-surface-3 transition hover:ring-accent active:scale-[0.98]"
            >
              <span className="text-3xl font-black">{PROFILE_LABELS[profile]}</span>
              {setting && (
                <span className="text-sm text-ink-muted" lang={locale}>
                  {setting}
                </span>
              )}
              <span className="text-sm text-ink-muted">~{program.durationMin} min</span>
            </Link>
          );
        })}
      </main>
    </>
  );
}
