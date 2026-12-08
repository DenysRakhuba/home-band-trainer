import { useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  isProfileId,
  isWorkoutId,
  PROFILE_LABELS,
  type ProfileId,
  type SessionOptions,
  type SessionPhase,
  type SessionPlan,
  type SessionStep,
  type WorkoutId,
} from '@/types';
import { getExercise, getProgram } from '@/data';
import { ExerciseFigure } from '@/figure';
import { AppHeader } from '@/components/AppHeader';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EquipmentList } from '@/components/EquipmentList';
import { BandCallout } from '@/components/BandCallout';
import { hasBand } from '@/lib/bands';
import { ExerciseModal } from '@/components/ExerciseModal';
import { LocalizedName } from '@/components/LocalizedName';
import { TimerPanel } from '@/components/TimerPanel';
import { formatDose, formatDuration, localize } from '@/lib/format';
import {
  buildSessionPlan,
  findStepIndexForItem,
  getSessionProgress,
  getSessionItems,
  unlockAudio,
  useSession,
  useWakeLock,
  clearSavedSession,
  type UseSessionResult,
  type SessionItemEntry,
  type ItemStatus,
} from '@/session';
import { usePreferences } from '@/state/preferences';
import { paths } from '@/routes';
import { testIds } from '@/testing/testIds';

/** Human-readable phase titles. */
const PHASE_LABELS: Readonly<Record<SessionPhase, string>> = {
  warmup: 'Warm-up',
  workout: 'Workout',
  stretch: 'Stretching',
};

/** Read a `0|1` query flag; `fallback` when absent. */
function readFlag(params: URLSearchParams, key: string, fallback: boolean): boolean {
  const value = params.get(key);
  if (value === null) return fallback;
  return value !== '0';
}

/**
 * Session player route (`/:profile/:workoutId/session`). Validates the URL, builds the
 * session plan from the program + query (`start`, `warmup`, `cooldown`) + training phase,
 * then mounts {@link SessionRunner}. The runner is keyed by the plan so a new plan restarts it.
 */
export default function SessionPlayer() {
  const { profile, workoutId } = useParams();
  const [search] = useSearchParams();
  const { trainingPhase } = usePreferences();

  const startItemId = search.get('start') ?? undefined;
  const options: SessionOptions = {
    includeWarmUp: readFlag(search, 'warmup', startItemId === undefined),
    includeCoolDown: readFlag(search, 'cooldown', true),
    trainingPhase,
  };
  const { includeWarmUp, includeCoolDown } = options;

  const plan = useMemo<SessionPlan | null>(() => {
    if (!isProfileId(profile) || !isWorkoutId(workoutId)) return null;
    return buildSessionPlan(getProgram(profile), workoutId, {
      includeWarmUp,
      includeCoolDown,
      trainingPhase,
    });
  }, [profile, workoutId, includeWarmUp, includeCoolDown, trainingPhase]);

  if (!isProfileId(profile)) return <Navigate to={paths.home()} replace />;
  if (!isWorkoutId(workoutId) || !plan) return <Navigate to={paths.workouts(profile)} replace />;

  const startIndex = startItemId ? Math.max(0, findStepIndexForItem(plan, startItemId)) : 0;
  const runnerKey = `${profile}-${workoutId}-${trainingPhase}-${includeWarmUp}-${includeCoolDown}-${startIndex}`;
  /** Identity of this session for save/restore: same route + options → same session. */
  const persistKey = [
    profile,
    workoutId,
    trainingPhase,
    includeWarmUp ? 'w1' : 'w0',
    includeCoolDown ? 'c1' : 'c0',
    startItemId ?? '',
  ].join('/');

  return (
    <SessionRunner
      key={runnerKey}
      profile={profile}
      workoutId={workoutId}
      plan={plan}
      startIndex={startIndex}
      persistKey={persistKey}
    />
  );
}

/** Props of {@link SessionRunner}. */
interface SessionRunnerProps {
  profile: ProfileId;
  workoutId: WorkoutId;
  plan: SessionPlan;
  startIndex: number;
  /** Save/restore identity passed to `useSession`. */
  persistKey: string;
}

/** The live session UI: current exercise, set counter, timers and navigation. */
function SessionRunner({ profile, workoutId, plan, startIndex, persistKey }: SessionRunnerProps) {
  const session = useSession(plan, startIndex, { persistKey });
  const { state, step } = session;
  const navigate = useNavigate();
  const [listOpen, setListOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [showRestored, setShowRestored] = useState(session.restored);
  const overview = paths.overview(profile, workoutId);
  const progress = getSessionProgress(state);
  const items = getSessionItems(state);

  useWakeLock(state.status !== 'done');

  /** Wrap a handler so the first tap also unlocks audio (required on iOS). */
  const withAudio =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      unlockAudio();
      fn(...args);
    };

  const title = `${PROFILE_LABELS[profile]} · Workout ${workoutId}`;

  /** Nothing done yet → leaving loses nothing, so no confirmation needed. */
  const untouched = progress.completedSteps === 0 && state.status === 'ready' && !session.restored;
  const exit = () => {
    clearSavedSession();
    navigate(overview);
  };

  if (state.status === 'done' || !step) {
    return (
      <>
        <AppHeader title={title} backTo={overview} backLabel="Back to workout" />
        <main
          data-testid={testIds.session.done}
          className="mx-auto flex max-w-md flex-col items-center gap-6 p-6 text-center"
        >
          <p className="text-6xl" aria-hidden="true">
            ✓
          </p>
          <h2 className="text-3xl font-black">Session complete</h2>
          <p className="text-ink-muted">
            Great work. Check your bands for tears before putting them away.
          </p>
          <Link
            to={paths.workouts(profile)}
            className="flex min-h-14 w-full items-center justify-center rounded-xl bg-accent text-lg font-black text-accent-ink"
          >
            Back to workouts
          </Link>
          <button
            type="button"
            onClick={session.restart}
            className="min-h-12 w-full rounded-xl bg-surface-3 font-bold"
          >
            Restart session
          </button>
        </main>
      </>
    );
  }

  const exercise = getExercise(step.exerciseId);

  return (
    <>
      <AppHeader
        title={title}
        backTo={overview}
        backLabel="Exit session"
        onBack={untouched ? exit : () => setConfirmExit(true)}
      />
      <main
        data-testid={testIds.session.root}
        data-status={state.status}
        className="mx-auto flex max-w-md flex-col gap-3 p-3 pb-40"
      >
        {showRestored && (
          <div
            role="status"
            data-testid={testIds.session.restoredBanner}
            className="flex items-center gap-3 rounded-2xl bg-surface-3 p-3"
          >
            <p className="flex-1 text-sm font-bold">Resumed where you left off.</p>
            <button
              type="button"
              onClick={() => {
                session.restart();
                setShowRestored(false);
              }}
              data-testid={testIds.session.startOver}
              className="min-h-11 rounded-lg bg-surface-2 px-3 text-sm font-bold"
            >
              Start over
            </button>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setShowRestored(false)}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-xl"
            >
              ×
            </button>
          </div>
        )}
        <SessionProgressBar
          phase={step.phase}
          completed={progress.completedSteps}
          total={progress.totalSteps}
          onToggleList={() => setListOpen((v) => !v)}
          listOpen={listOpen}
        />

        {listOpen && (
          <SessionList
            items={items}
            steps={plan.steps}
            onSelect={(i) => {
              session.goToStep(i);
              setListOpen(false);
            }}
          />
        )}

        {state.status === 'resting' && state.timer ? (
          <>
            <TimerPanel
              kind="rest"
              remainingMs={session.remainingMs}
              durationMs={state.timer.durationMs}
              paused={state.timer.endsAt === null}
              onMinus={() => session.adjust(-15)}
              onPlus={() => session.adjust(15)}
              onPause={session.pause}
              onResume={session.resume}
              onSkip={withAudio(session.skipRest)}
            />
            <UpNext step={step} returning={isReturning(items)} />
          </>
        ) : (
          <CurrentStepCard
            key={step.key}
            step={step}
            returning={isReturning(items)}
            compact={state.status === 'working'}
            onOpenDetails={() => setDetailsOpen(true)}
          />
        )}

        {state.status === 'working' && state.timer && (
          <TimerPanel
            kind="work"
            remainingMs={session.remainingMs}
            durationMs={state.timer.durationMs}
            paused={state.timer.endsAt === null}
            onMinus={() => session.adjust(-15)}
            onPlus={() => session.adjust(15)}
            onPause={session.pause}
            onResume={session.resume}
            onSkip={withAudio(session.completeStep)}
          />
        )}

        {state.status === 'ready' && (
          <PrimaryActions step={step} session={session} withAudio={withAudio} />
        )}

        {state.status !== 'resting' && session.nextStep && <NextUpLine step={session.nextStep} />}
      </main>

      <BottomNav step={step} session={session} />

      <ConfirmDialog
        open={confirmExit}
        title="Leave the session?"
        message="Your progress is kept on this device, so you can come back to it later."
        confirmLabel="Leave session"
        cancelLabel="Keep training"
        onConfirm={() => navigate(overview)}
        onCancel={() => setConfirmExit(false)}
      />

      <ExerciseModal
        exerciseId={detailsOpen ? exercise.id : null}
        equipment={step.equipment.length > 0 ? step.equipment : undefined}
        notes={step.notes ? [step.notes] : undefined}
        onClose={() => setDetailsOpen(false)}
      />
    </>
  );
}

/** Phase label, overall progress bar and the exercise-list toggle. */
function SessionProgressBar({
  phase,
  completed,
  total,
  listOpen,
  onToggleList,
}: {
  phase: SessionPhase;
  completed: number;
  total: number;
  listOpen: boolean;
  onToggleList: () => void;
}) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <span
        data-testid={testIds.session.phase}
        data-phase={phase}
        className="rounded-full bg-surface-3 px-3 py-1 text-sm font-bold uppercase tracking-wide"
      >
        {PHASE_LABELS[phase]}
      </span>
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3"
        role="progressbar"
        aria-label="Session progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
      >
        <div className="h-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <button
        type="button"
        onClick={onToggleList}
        aria-expanded={listOpen}
        aria-label="Exercise list"
        data-testid={testIds.session.listToggle}
        className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-2"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  );
}

/** "Set 2 / 4", "Round 1 / 3 · Exercise 2 / 2" or "Step 3 / 6". */
function setCounterLabel(step: SessionStep): string {
  if (step.phase !== 'workout') return `Step ${step.itemIndex + 1} / ${step.itemCount}`;
  if (step.partCount !== undefined && step.partIndex !== undefined) {
    return `Round ${step.setNumber} / ${step.setCount} · Exercise ${step.partIndex + 1} / ${step.partCount}`;
  }
  return `Set ${step.setNumber} / ${step.setCount}`;
}

/** The big card describing what to do right now. */
function CurrentStepCard({
  step,
  compact,
  returning,
  onOpenDetails,
}: {
  step: SessionStep;
  /** The row was left for later and the user is now coming back to it. */
  returning: boolean;
  /** Smaller layout while a work timer runs, so the timer controls stay on screen. */
  compact: boolean;
  onOpenDetails: () => void;
}) {
  const { locale } = usePreferences();
  const exercise = getExercise(step.exerciseId);
  const name = localize(exercise.name, locale);
  return (
    <section
      className="flex flex-col items-center gap-2 rounded-2xl bg-surface-2 p-4 text-center"
      aria-live="polite"
    >
      {returning && (
        <p
          data-testid={testIds.session.returnHint}
          className="rounded-full bg-rest/20 px-3 py-1 text-xs font-bold uppercase tracking-wide text-rest"
        >
          Left for later · back to it now
        </p>
      )}
      <button
        type="button"
        onClick={onOpenDetails}
        aria-label={`How to do ${name}`}
        data-testid={testIds.session.figure}
        className="rounded-xl text-ink"
      >
        <ExerciseFigure exerciseId={step.exerciseId} size={compact ? 120 : 220} title={name} />
      </button>
      <LocalizedName
        text={exercise.name}
        testId={testIds.session.exerciseName}
        className="text-2xl font-black"
      />
      <p data-testid={testIds.session.setCounter} className="text-lg font-bold text-accent">
        {setCounterLabel(step)}
      </p>
      <p data-testid={testIds.session.dose} className="text-3xl font-black">
        {formatDose(step.dose)}
      </p>
      {step.side && (
        <p
          data-testid={testIds.session.side}
          className="rounded-full bg-surface-3 px-3 py-1 text-sm font-bold uppercase"
        >
          {step.side === 'left' ? 'Left side' : 'Right side'}
        </p>
      )}
      {hasBand(step.equipment) ? (
        <div data-testid={testIds.session.equipment} className="w-full text-left">
          <BandCallout equipment={step.equipment} size={compact ? 'md' : 'lg'} />
        </div>
      ) : (
        step.equipment.length > 0 &&
        !compact && (
          <EquipmentList
            equipment={step.equipment}
            testId={testIds.session.equipment}
            className="justify-center"
          />
        )
      )}
      {step.notes && !compact && (
        <p className="text-sm text-ink-muted">{localize(step.notes, locale)}</p>
      )}
    </section>
  );
}

/** Context line shown during rest: what comes next. */
function UpNext({ step, returning }: { step: SessionStep; returning: boolean }) {
  const { locale } = usePreferences();
  const exercise = getExercise(step.exerciseId);
  return (
    <section
      data-testid={testIds.session.nextUp}
      className="flex flex-col gap-3 rounded-2xl bg-surface-2 p-3"
    >
      <div className="flex items-center gap-3">
        <ExerciseFigure
          exerciseId={step.exerciseId}
          size={88}
          title={localize(exercise.name, locale)}
        />
        <div className="min-w-0 flex-1 text-left">
          <p
            data-testid={returning ? testIds.session.returnHint : undefined}
            className={`text-xs font-bold uppercase tracking-wide ${returning ? 'text-rest' : 'text-ink-muted'}`}
          >
            {returning ? 'Next up · left for later' : 'Next up'}
          </p>
          <LocalizedName
            text={exercise.name}
            testId={testIds.session.exerciseName}
            className="text-lg font-black"
          />
          <p data-testid={testIds.session.setCounter} className="text-sm font-bold text-accent">
            {setCounterLabel(step)}
          </p>
          <p data-testid={testIds.session.dose} className="font-bold">
            {formatDose(step.dose)}
            {step.side ? ` · ${step.side === 'left' ? 'Left' : 'Right'} side` : ''}
          </p>
        </div>
      </div>
      {/* Grab the right band while resting. */}
      {hasBand(step.equipment) && <BandCallout equipment={step.equipment} size="md" />}
    </section>
  );
}

/** Small muted "Then: …" line under the current step. */
function NextUpLine({ step }: { step: SessionStep }) {
  const { locale } = usePreferences();
  const exercise = getExercise(step.exerciseId);
  return (
    <p className="text-center text-sm text-ink-muted">
      Then: {localize(exercise.name, locale)} · {setCounterLabel(step)}
    </p>
  );
}

/** Main buttons while waiting for the user: start a timed set, or mark the set done. */
function PrimaryActions({
  step,
  session,
  withAudio,
}: {
  step: SessionStep;
  session: UseSessionResult;
  withAudio: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
}) {
  const doneLabel =
    step.restAfterSec !== null
      ? `Done · rest ${formatDuration(step.restAfterSec * 1000)}`
      : 'Done · next';
  const primary =
    'flex min-h-16 w-full items-center justify-center rounded-2xl text-xl font-black active:scale-[0.98] transition-transform';
  return (
    <div className="flex flex-col gap-2">
      {step.dose.kind === 'time' && (
        <button
          type="button"
          onClick={withAudio(session.startWork)}
          data-testid={testIds.session.startWork}
          className={`${primary} bg-work text-accent-ink`}
        >
          Start {formatDuration(step.dose.maxSec * 1000)} timer
        </button>
      )}
      <button
        type="button"
        onClick={withAudio(session.completeStep)}
        data-testid={testIds.session.completeStep}
        className={`${primary} ${step.dose.kind === 'time' ? 'bg-surface-3 text-ink' : 'bg-accent text-accent-ink'}`}
      >
        {doneLabel}
      </button>
      <button
        type="button"
        onClick={session.skipItem}
        data-testid={testIds.session.skipItem}
        className="min-h-11 self-center rounded-lg px-4 text-sm font-bold text-ink-muted underline-offset-4 hover:underline"
      >
        {step.phase === 'workout' ? 'Skip this exercise' : 'Skip this step'}
      </button>
    </div>
  );
}

/** Fixed bottom bar: previous / skip phase / next. */
function BottomNav({ step, session }: { step: SessionStep; session: UseSessionResult }) {
  const btn =
    'flex min-h-12 flex-1 items-center justify-center rounded-xl bg-surface-2 px-2 text-sm font-bold active:scale-95';
  return (
    <nav
      aria-label="Session navigation"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-surface-3 bg-surface/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-md gap-2 p-3">
        <button
          type="button"
          onClick={session.previousItem}
          data-testid={testIds.session.previousItem}
          className={btn}
        >
          ‹ Prev
        </button>
        {step.phase !== 'workout' && (
          <button
            type="button"
            onClick={session.skipPhase}
            data-testid={testIds.session.skipPhase}
            className={btn}
          >
            Skip {PHASE_LABELS[step.phase].toLowerCase()}
          </button>
        )}
        <button
          type="button"
          onClick={session.nextItem}
          data-testid={testIds.session.nextItem}
          className={btn}
        >
          Next ›
        </button>
      </div>
    </nav>
  );
}

/**
 * True when the current row was postponed: some row AFTER it (plan order, same phase)
 * is already finished, i.e. the user went past it and came back.
 */
function isReturning(items: SessionItemEntry[]): boolean {
  const idx = items.findIndex((i) => i.isCurrent);
  const current = items[idx];
  if (!current || current.phase !== 'workout') return false;
  return items.slice(idx + 1).some((i) => i.phase === current.phase && i.status !== 'pending');
}

/** Short status label for the list. */
const ITEM_STATUS_LABEL: Readonly<Record<ItemStatus, string>> = {
  done: 'Done',
  skipped: 'Skipped',
  partial: 'In progress',
  pending: '',
};

/** Status icon shown at the start of a list row. */
function StatusIcon({ status, current }: { status: ItemStatus; current: boolean }) {
  const base = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-black';
  if (status === 'done')
    return (
      <span aria-hidden="true" className={`${base} bg-work text-accent-ink`}>
        ✓
      </span>
    );
  if (status === 'skipped')
    return (
      <span aria-hidden="true" className={`${base} bg-surface-3 text-ink-muted`}>
        –
      </span>
    );
  if (current)
    return (
      <span aria-hidden="true" className={`${base} bg-accent-ink text-accent`}>
        ▶
      </span>
    );
  return <span aria-hidden="true" className={`${base} border-2 border-surface-3`} />;
}

/**
 * Drawer listing every row / guided step with its progress, grouped by phase.
 * Done rows are disabled; skipped rows stay tappable (re-opens them); any pending
 * row can be picked to do exercises in a different order.
 */
function SessionList({
  items,
  steps,
  onSelect,
}: {
  items: SessionItemEntry[];
  /** All plan steps, to name every exercise of a superset row. */
  steps: SessionStep[];
  onSelect: (stepIndex: number) => void;
}) {
  const { locale } = usePreferences();
  const phases = (['warmup', 'workout', 'stretch'] as const).filter((p) =>
    items.some((i) => i.phase === p),
  );
  return (
    <nav
      aria-label="Exercises in this session"
      data-testid={testIds.session.list}
      className="rounded-2xl bg-surface-2 p-2"
    >
      {phases.map((phase) => (
        <section key={phase} className="mb-2 last:mb-0">
          <h2 className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
            {PHASE_LABELS[phase]}
          </h2>
          <ol className="flex flex-col gap-1">
            {items
              .filter((i) => i.phase === phase)
              .map((item) => {
                const { step, status, isCurrent } = item;
                const ids = [
                  ...new Set(
                    steps
                      .slice(item.firstStepIndex, item.firstStepIndex + item.totalSteps)
                      .map((s) => s.exerciseId),
                  ),
                ];
                const name = ids.map((id) => localize(getExercise(id).name, locale)).join(' + ');
                const isDone = status === 'done';
                const detail =
                  status === 'partial'
                    ? `${item.doneSteps} / ${item.totalSteps} ${step.partCount ? 'steps' : 'sets'}`
                    : ITEM_STATUS_LABEL[status];
                return (
                  <li key={step.key}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.firstStepIndex)}
                      disabled={isDone}
                      aria-current={isCurrent ? 'step' : undefined}
                      aria-label={`${name}${detail ? `, ${detail}` : ''}`}
                      data-testid={testIds.session.listItem(item.firstStepIndex)}
                      data-status={status}
                      className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left disabled:cursor-not-allowed ${
                        isCurrent
                          ? 'bg-accent text-accent-ink'
                          : isDone
                            ? 'opacity-50'
                            : status === 'skipped'
                              ? 'opacity-70 hover:bg-surface-3'
                              : 'hover:bg-surface-3'
                      }`}
                    >
                      <StatusIcon status={status} current={isCurrent} />
                      <span className={`flex-1 truncate font-bold ${isDone ? 'line-through' : ''}`}>
                        {name}
                      </span>
                      {detail && (
                        <span className="shrink-0 text-xs font-bold uppercase opacity-80">
                          {detail}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
    </nav>
  );
}
