import { expect, test } from './fixtures';

/**
 * Session player flows. The player's timers are timestamp-based (`Date.now()` + a 250 ms
 * `setInterval`), so the Playwright fake clock is installed BEFORE navigation and time is
 * jumped with `fastForward`. The clock keeps flowing naturally between jumps, so freshly
 * started countdowns are asserted with a small tolerance (e.g. 2:00 or 1:59).
 */
test.describe('session player', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
  });

  test('full session: warm-up → workout set → leg rest with +15 s → set 2; skip rest', async ({
    page,
    overviewPage,
    sessionPage: s,
  }) => {
    await overviewPage.goto('male', 'A');
    await overviewPage.startWorkout.click();
    await expect(page).toHaveURL(/#\/male\/A\/session\?warmup=1&cooldown=1$/);

    await s.expectPhase('warmup');
    await expect(s.phase).toHaveText('Warm-up');
    await expect(s.setCounter).toHaveText('Step 1 / 6');

    await s.skipPhase.click();
    await s.expectPhase('workout');
    await expect(s.skipPhase).toHaveCount(0);
    await expect(s.exerciseName).toContainText('Band Squat');
    await expect(s.setCounter).toHaveText('Set 1 / 4');
    await expect(s.completeStep).toContainText('rest 2:00');

    // Done → leg-dominant rest: 120 s.
    await s.completeStep.click();
    await s.expectStatus('resting');
    await s.expectTimer('rest');
    await expect(s.timerKind).toHaveText('Rest');
    await expect(s.timerRemaining).toHaveText(/^(2:00|1:59)$/);
    // During rest the card previews the next set.
    await expect(s.setCounter).toHaveText('Set 2 / 4');

    await s.timerPlus.click();
    await expect(s.timerRemaining).toHaveText(/^2:1[45]$/);
    await s.timerMinus.click();
    await expect(s.timerRemaining).toHaveText(/^(2:00|1:5\d)$/);
    await s.timerPlus.click();
    await expect(s.timerRemaining).toHaveText(/^2:1[0-5]$/);

    // Past the end of the (135 s) rest → back to ready on set 2.
    await page.clock.fastForward('02:20');
    await s.expectStatus('ready');
    await expect(s.timer).toHaveCount(0);
    await expect(s.setCounter).toHaveText('Set 2 / 4');
    await expect(s.exerciseName).toContainText('Band Squat');

    // Skip rest.
    await s.completeStep.click();
    await s.expectTimer('rest');
    await s.timerSkip.click();
    await s.expectStatus('ready');
    await expect(s.setCounter).toHaveText('Set 3 / 4');
  });

  test('start here from the plank: work timer then rest', async ({ page, overviewPage, sessionPage: s }) => {
    await overviewPage.goto('male', 'A');
    await overviewPage.startHere('male-A-8').click();
    await expect(page).toHaveURL(/start=male-A-8&warmup=0/);

    await s.expectPhase('workout');
    await expect(s.exerciseName).toContainText('Plank');
    await expect(s.setCounter).toHaveText('Set 1 / 3');
    await expect(s.startWork).toHaveText('Start 1:00 timer');

    await s.startWork.click();
    await s.expectStatus('working');
    await s.expectTimer('work');
    await expect(s.timerKind).toHaveText('Work');
    await expect(s.timerRemaining).toHaveText(/^(1:00|0:59)$/);

    await page.clock.fastForward('01:01');
    await s.expectStatus('resting');
    await s.expectTimer('rest');
    await expect(s.timerRemaining).toHaveText(/^1:1[0-5]$/);
    await expect(s.setCounter).toHaveText('Set 2 / 3');
  });

  test('next / previous item navigation', async ({ sessionPage: s }) => {
    await s.goto('male', 'A', { start: 'male-A-1', warmup: false, cooldown: false });
    await expect(s.exerciseName).toContainText('Band Squat');

    // "Next ›" postpones the row (it stays pending) and moves to the next one.
    await s.nextItem.click();
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await expect(s.setCounter).toHaveText('Set 1 / 4');
    await s.nextItem.click();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');

    // "‹ Prev" goes to the nearest earlier row with pending steps.
    await s.previousItem.click();
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await s.previousItem.click();
    await expect(s.exerciseName).toContainText('Band Squat');

    // "Next" during a rest between sets of a row jumps to the next row.
    await s.completeStep.click();
    await s.expectTimer('rest');
    await expect(s.setCounter).toHaveText('Set 2 / 4');
    await s.nextItem.click();
    await s.expectStatus('ready');
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await expect(s.setCounter).toHaveText('Set 1 / 4');

    // "Next" during a rest between rows ends the rest and stays on the "Next up" row.
    await s.goto('male', 'A', { start: 'male-A-5', warmup: false, cooldown: false });
    await expect(s.exerciseName).toContainText('Band Overhead Press');
    await s.completeAndSkipRest();
    await s.completeAndSkipRest();
    await expect(s.setCounter).toHaveText('Set 3 / 3');
    await s.completeStep.click(); // last set of row 5 → rest before row 6
    await s.expectTimer('rest');
    await expect(s.exerciseName).toContainText('Face Pull');
    await s.nextItem.click();
    await s.expectStatus('ready');
    await expect(s.exerciseName).toContainText('Face Pull');
    await expect(s.setCounter).toHaveText('Set 1 / 3');
  });

  test('exercise list drawer jumps to a row', async ({ sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false, cooldown: false });
    await expect(s.list).toHaveCount(0);

    await s.openList();
    await expect(s.listToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(s.listItem(0)).toHaveAttribute('aria-current', 'step');
    await s.expectListStatus(0, 'pending');

    // Rows 1–3 have 4 sets each → row 4 (single-leg RDL) starts at step 12.
    await s.listItem(12).click();
    await expect(s.list).toHaveCount(0);
    await expect(s.exerciseName).toContainText('Band Single-Leg Romanian Deadlift');
    await expect(s.setCounter).toHaveText('Set 1 / 3');
    await s.openList();
    await expect(s.listItem(12)).toHaveAttribute('aria-current', 'step');
    await expect(s.listItem(0)).not.toHaveAttribute('aria-current', 'step');
  });

  test('stretching phase chains timed holds automatically', async ({ page, overviewPage, sessionPage: s }) => {
    await overviewPage.goto('female', 'B');
    await overviewPage.startHere('female-B-7').click();

    // Knee side plank (timed, per side): 2 sets × left/right. The left side waits for
    // the user; finishing it starts the right side hands-free.
    await expect(s.exerciseName).toContainText('Knee Side Plank');
    await expect(s.setCounter).toHaveText('Set 1 / 2');
    await expect(s.side).toHaveText('Left side');
    await s.expectStatus('ready');
    await s.completeStep.click();
    await expect(s.side).toHaveText('Right side');
    await s.expectStatus('working');
    await s.expectTimer('work');
    await s.timerSkip.click(); // ends the hold = completes the step → rest between sets
    await s.expectTimer('rest');
    await s.timerSkip.click();
    await expect(s.setCounter).toHaveText('Set 2 / 2');
    await expect(s.side).toHaveText('Left side');
    await s.completeStep.click();
    await expect(s.side).toHaveText('Right side');
    await s.expectStatus('working');
    // Let the last hold of the row run out (30 s).
    await page.clock.fastForward('00:31');
    // Between-rows rest; after it nothing auto-starts in the workout.
    await s.expectTimer('rest');
    await s.timerSkip.click();
    await s.expectStatus('ready');

    // Free order: the earlier rows (never started) come back before stretching.
    await s.expectPhase('workout');
    await expect(s.exerciseName).toContainText('Reverse Lunge');
    await expect(s.returnHint).toBeVisible();
    await s.skipItems(6);

    // Stretching begins; the first hold waits so the user can get into position.
    await s.expectPhase('stretch');
    await expect(s.exerciseName).toContainText('Child’s Pose');
    await expect(s.setCounter).toHaveText('Step 1 / 8');
    await s.expectStatus('ready');
    await s.startWork.click();
    await s.expectStatus('working');
    await s.expectTimer('work');

    // Hold ends → next step; it is repetitions, so it waits for the user.
    await page.clock.fastForward('00:46');
    await expect(s.exerciseName).toContainText('Cat-Cow');
    await s.expectStatus('ready');
    await expect(s.timer).toHaveCount(0);

    await s.completeStep.click();
    await expect(s.exerciseName).toContainText('Hip Flexor Stretch');
    await expect(s.side).toHaveText('Left side');
    await expect(s.setCounter).toHaveText('Step 3 / 8');
    await s.startWork.click();
    await s.expectStatus('working');

    // From here every timed hold chains into the next without a tap:
    // hip flexor left → right → hamstring left.
    await page.clock.fastForward('00:46');
    await expect(s.side).toHaveText('Right side');
    await expect(s.setCounter).toHaveText('Step 3 / 8');
    await s.expectStatus('working');
    await expect(s.timerRemaining).toHaveText(/^0:4[0-5]$/);

    await page.clock.fastForward('00:46');
    await expect(s.exerciseName).toContainText('Hamstring');
    await expect(s.side).toHaveText('Left side');
    await expect(s.setCounter).toHaveText('Step 4 / 8');
    await s.expectStatus('working');
    await expect(s.timerRemaining).toHaveText(/^0:4[0-5]$/);
  });

  test('finishing everything shows the done screen', async ({ overviewPage, sessionPage: s }) => {
    await overviewPage.goto('male', 'A');
    await overviewPage.startWorkout.click();

    await s.expectPhase('warmup');
    await s.skipPhase.click();
    await s.expectPhase('workout');
    // "Next ›" only postpones in the free-order engine; skipping rows ends the phase.
    await s.skipItems(8);

    await s.expectPhase('stretch');
    await expect(s.skipPhase).toHaveText('Skip stretching');
    await s.skipPhase.click();

    await expect(s.done).toBeVisible();
    await expect(s.done.getByRole('heading', { name: 'Session complete' })).toBeVisible();
    await expect(s.root).toHaveCount(0);
    await expect(s.back).toHaveAccessibleName('Back to workout');
  });
});
