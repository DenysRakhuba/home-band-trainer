import { expect, test } from './fixtures';

/**
 * Free-order session engine: rows can be postponed ("Next ›"), skipped for good
 * ("Skip this exercise"), picked from the list drawer, and the workout phase ends only
 * when nothing is pending. Male A plan without warm-up (regular phase), step indices of
 * each row's first step: A1 0, A2 4, A3 8, A4 12, A5 15, A6 18, A7 21, A8 27, stretching 30.
 * Rests are always skipped, so no fake clock is needed.
 */

/** First step index of each male A row (no warm-up, week 3+). */
const ROW = { a1: 0, a2: 4, a3: 8 } as const;

test.describe('free-order session', () => {
  test('postponed row comes back after the last row, before stretching', async ({ sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.expectPhase('workout');

    // Row 1: all 4 sets (the 4th is followed by the between-rows rest).
    await expect(s.exerciseName).toContainText('Band Squat');
    for (let i = 0; i < 4; i++) await s.completeAndSkipRest();

    // Row 2: postpone it.
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await s.nextItem.click();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');

    // Rows 3–7: skip to keep the test fast.
    await s.skipItems(5);

    // Row 8 (last row), completed set by set.
    await expect(s.exerciseName).toContainText('Plank');
    await expect(s.returnHint).toHaveCount(0);
    await s.completeAndSkipRest();
    await s.completeAndSkipRest();
    await expect(s.setCounter).toHaveText('Set 3 / 3');
    // The last row is followed by the between-rows rest, which previews the postponed row.
    await s.completeStep.click();
    await s.expectTimer('rest');
    await expect(s.nextUp).toContainText('Band Push-Up');
    await s.timerSkip.click();

    // Back to the postponed row 2 — not stretching.
    await s.expectPhase('workout');
    await s.expectStatus('ready');
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await expect(s.setCounter).toHaveText('Set 1 / 4');
    await expect(s.returnHint).toBeVisible();
    await expect(s.returnHint).toHaveText(/left for later/i);

    // Finish row 2 → stretching starts straight away (no rest across the phase change).
    for (let i = 0; i < 3; i++) await s.completeAndSkipRest();
    await expect(s.setCounter).toHaveText('Set 4 / 4');
    await s.completeStep.click();
    await s.expectPhase('stretch');
    await s.expectStatus('ready');
    await expect(s.timer).toHaveCount(0);
  });

  test('a skipped row is never offered again automatically, but can be re-opened', async ({ sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false, cooldown: false });
    await s.nextItem.click();
    await s.nextItem.click();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');
    await expect(s.skipItem).toHaveText('Skip this exercise');
    await s.skipItem.click();
    await expect(s.exerciseName).toContainText('Band Single-Leg Romanian Deadlift');

    await s.openList();
    await s.expectListStatus(ROW.a3, 'skipped');
    await expect(s.listItem(ROW.a3)).toBeEnabled();
    await expect(s.listItem(ROW.a3)).toHaveAccessibleName(/Skipped/);
    await s.listToggle.click();

    // Cycle through every pending row twice over (wrap-around): row 3 never shows up.
    const seen: string[] = [];
    for (let i = 0; i < 9; i++) {
      await s.nextItem.click();
      await expect(s.exerciseName).not.toContainText('Band Bent-Over Row');
      seen.push((await s.exerciseName.textContent()) ?? '');
    }
    expect(seen.some((n) => n.includes('Band Squat'))).toBe(true); // it did wrap around

    // Tapping the skipped row in the list re-opens it.
    await s.openList();
    await s.listItem(ROW.a3).click();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');
    await expect(s.setCounter).toHaveText('Set 1 / 4');
    await s.openList();
    await s.expectListStatus(ROW.a3, 'pending');
    await expect(s.listItem(ROW.a3)).toHaveAttribute('aria-current', 'step');
  });

  test('done rows are disabled, partial rows resume; statuses survive a reload', async ({ page, sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false, cooldown: false });

    // Row 1 fully done, row 2: one set done, then postponed.
    for (let i = 0; i < 4; i++) await s.completeAndSkipRest();
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await s.completeAndSkipRest();
    await expect(s.setCounter).toHaveText('Set 2 / 4');
    await s.nextItem.click();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');

    await s.openList();
    await s.expectListStatus(ROW.a1, 'done');
    await expect(s.listItem(ROW.a1)).toBeDisabled();
    await s.expectListStatus(ROW.a2, 'partial');
    await expect(s.listItem(ROW.a2)).toContainText('1 / 4 sets');
    await s.expectListStatus(ROW.a3, 'pending');
    await expect(s.listItem(ROW.a3)).toHaveAttribute('aria-current', 'step');

    // Reload: progress is restored from localStorage.
    await page.reload();
    await expect(s.restoredBanner).toBeVisible();
    await expect(s.exerciseName).toContainText('Band Bent-Over Row');
    await s.openList();
    await s.expectListStatus(ROW.a1, 'done');
    await expect(s.listItem(ROW.a1)).toBeDisabled();
    await s.expectListStatus(ROW.a2, 'partial');

    // Tapping the partial row resumes at its next set.
    await s.listItem(ROW.a2).click();
    await expect(s.exerciseName).toContainText('Band Push-Up');
    await expect(s.setCounter).toHaveText('Set 2 / 4');
  });

  test('band visibility: overview band block and session band callout', async ({ overviewPage, sessionPage: s }) => {
    await overviewPage.goto('male', 'A');
    const block = overviewPage.band('male-A-1');
    await expect(block).toBeVisible();
    await expect(block.getByRole('group', { name: 'Bands 5 + 3 together' })).toBeVisible();
    await expect(block.getByRole('group', { name: 'Bands 5 + 4 together' })).toBeVisible();
    await expect(overviewPage.row('male-A-1')).toHaveAttribute('data-band-level', /^[1-5]$/);
    await expect(overviewPage.row('male-A-8')).not.toHaveAttribute('data-band-level', /./);

    // Session: band exercise shows the callout inside the equipment area…
    await s.goto('male', 'A', { warmup: false, cooldown: false });
    const callout = s.bandCallout(s.equipment);
    await expect(callout).toBeVisible();
    await expect(callout).toHaveAccessibleName(/5 \+ 3 together/);
    // …and on the rest "Next up" card.
    await s.completeStep.click();
    await s.expectTimer('rest');
    await expect(s.bandCallout(s.nextUp)).toBeVisible();

    // Plank: no band → no callout.
    await s.goto('male', 'A', { start: 'male-A-8', cooldown: false });
    await expect(s.exerciseName).toContainText('Plank');
    await expect(s.bandCallout()).toHaveCount(0);
  });
});
