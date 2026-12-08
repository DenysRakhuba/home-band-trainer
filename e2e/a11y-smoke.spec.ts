import type { Page } from '@playwright/test';
import { testIds } from '../src/testing/testIds';
import { expect, test, url } from './fixtures';

/**
 * Light accessibility smoke checks for every screen: one `h1` (the header title),
 * and an accessible name on every button.
 */

/** Assert the screen has exactly one `h1` and it is the header title. */
async function expectSingleHeaderTitle(page: Page): Promise<void> {
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(page.getByTestId(testIds.app.header).getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(h1).toHaveAttribute('data-testid', testIds.app.title);
  await expect(h1).not.toHaveText('');
}

/** Assert every visible button has a non-empty accessible name. */
async function expectNamedButtons(page: Page): Promise<void> {
  const buttons = page.getByRole('button');
  const count = await buttons.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(buttons.nth(i), `button #${i} has an accessible name`).toHaveAccessibleName(/\S/);
  }
}

/** Screens to check, each reached by a direct URL. */
const screens: { name: string; path: string }[] = [
  { name: 'home', path: url.home() },
  { name: 'workout select', path: url.workouts('female') },
  { name: 'overview', path: url.overview('male', 'A') },
  { name: 'session', path: url.session('male', 'B') },
  { name: 'session (timed step)', path: url.session('male', 'A', { start: 'male-A-8', cooldown: false }) },
];

test.describe('a11y smoke', () => {
  for (const screen of screens) {
    test(`${screen.name}: one h1 and named buttons`, async ({ page }) => {
      await page.goto(screen.path);
      await expect(page.getByTestId(testIds.app.title)).toBeVisible();
      await expectSingleHeaderTitle(page);
      await expectNamedButtons(page);
    });
  }

  test('session with drawer and rest timer: named buttons', async ({ page, sessionPage: s }) => {
    await page.clock.install();
    await s.goto('male', 'A', { warmup: false });
    await s.listToggle.click();
    await expect(s.list).toBeVisible();
    await expectNamedButtons(page);
    await s.listToggle.click();
    await s.completeStep.click();
    await s.expectTimer('rest');
    await expectSingleHeaderTitle(page);
    await expectNamedButtons(page);
  });

  test('done screen: one h1 and named buttons', async ({ sessionPage: s, page }) => {
    // Free-order engine: the session ends only when nothing is pending → skip all 7 rows.
    await s.goto('female', 'A', { warmup: false, cooldown: false });
    await s.skipItems(7);
    await expect(s.done).toBeVisible();
    await expectSingleHeaderTitle(page);
    await expectNamedButtons(page);
  });

  test('exercise modal: named buttons, labelled dialog', async ({ page, overviewPage }) => {
    await overviewPage.goto('female', 'B');
    await overviewPage.preview('female-B-1').click();
    await expect(overviewPage.modal).toBeVisible();
    await expect(overviewPage.modal).toHaveAccessibleName(/\S/);
    await expectNamedButtons(page);
  });
});
