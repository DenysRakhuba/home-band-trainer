import { testIds } from '../src/testing/testIds';
import { expect, test } from './fixtures';

/**
 * Session safety nets: progress survives a reload (localStorage snapshot), and
 * leaving a started session asks for confirmation first.
 */
test.describe('session restore & exit confirmation', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
  });

  test('a reload resumes the session at the same set, mid-rest', async ({ page, sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false });
    await expect(s.setCounter).toHaveText('Set 1 / 4');
    await s.completeStep.click();
    await s.expectStatus('resting');

    await page.reload();

    await expect(page.getByTestId(testIds.session.restoredBanner)).toBeVisible();
    await s.expectStatus('resting');
    await s.expectTimer('rest');
    await expect(s.setCounter).toHaveText('Set 2 / 4');
  });

  test('"Start over" drops the restored progress', async ({ page, sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.completeStep.click();
    await s.timerSkip.click();
    await expect(s.setCounter).toHaveText('Set 2 / 4');

    await page.reload();
    await page.getByTestId(testIds.session.startOver).click();

    await expect(page.getByTestId(testIds.session.restoredBanner)).toHaveCount(0);
    await s.expectStatus('ready');
    await expect(s.setCounter).toHaveText('Set 1 / 4');
  });

  test('leaving an untouched session needs no confirmation', async ({ page, sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.back.click();
    await expect(page.getByTestId(testIds.confirm.dialog)).toHaveCount(0);
    await expect(page).toHaveURL(/#\/male\/A$/);
  });

  test('leaving a started session asks first; "Keep training" stays', async ({
    page,
    sessionPage: s,
  }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.completeStep.click();
    await s.expectStatus('resting');

    await s.back.click();
    const dialog = page.getByRole('alertdialog', { name: 'Leave the session?' });
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId(testIds.confirm.cancel)).toBeFocused();

    await page.getByTestId(testIds.confirm.cancel).click();
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/\/session/);
    await s.expectStatus('resting');

    // Escape also cancels.
    await s.back.click();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/\/session/);
  });

  test('confirming leaves, and starting the same session again resumes it', async ({
    page,
    sessionPage: s,
  }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.completeStep.click();
    await s.timerSkip.click();

    await s.back.click();
    await page.getByTestId(testIds.confirm.confirm).click();
    await expect(page).toHaveURL(/#\/male\/A$/);
    await expect(page.getByTestId(testIds.overview.startWorkout)).toBeVisible();

    await s.goto('male', 'A', { warmup: false });
    await expect(page.getByTestId(testIds.session.restoredBanner)).toBeVisible();
    await expect(s.setCounter).toHaveText('Set 2 / 4');
  });

  test('a different session does not pick up the saved progress', async ({ page, sessionPage: s }) => {
    await s.goto('male', 'A', { warmup: false });
    await s.completeStep.click();
    await s.timerSkip.click();

    await s.goto('male', 'B', { warmup: false });
    await expect(page.getByTestId(testIds.session.restoredBanner)).toHaveCount(0);
    // Male B row 1 (Bulgarian split squat) has 3 sets.
    await expect(s.setCounter).toHaveText('Set 1 / 3');
  });
});
