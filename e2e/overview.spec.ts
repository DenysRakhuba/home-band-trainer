import { testIds } from '../src/testing/testIds';
import { expect, test } from './fixtures';

/** Any Cyrillic letter. */
const CYRILLIC = /[Ѐ-ӿ]/;

test.describe('workout overview', () => {
  test.beforeEach(async ({ overviewPage }) => {
    await overviewPage.goto('male', 'A');
  });

  test('training phase toggle changes the sets and persists after reload', async ({ page, overviewPage }) => {
    // Default phase is "Week 3+".
    await expect(overviewPage.phaseOption('regular')).toHaveAttribute('aria-pressed', 'true');
    await expect(overviewPage.sets('male-A-1')).toHaveText('4');

    await overviewPage.setPhase('early');
    await expect(overviewPage.sets('male-A-1')).toHaveText('3');

    await page.reload();
    await expect(overviewPage.phaseOption('early')).toHaveAttribute('aria-pressed', 'true');
    await expect(overviewPage.sets('male-A-1')).toHaveText('3');

    await overviewPage.setPhase('regular');
    await expect(overviewPage.sets('male-A-1')).toHaveText('4');
  });

  test('global EN/UK toggle switches exercise names', async ({ overviewPage }) => {
    const name = overviewPage.name('male-A-1');
    await expect(name).toContainText('Band Squat');
    await expect(name).not.toContainText(CYRILLIC);

    await overviewPage.setLocale('uk');
    await expect(name).toContainText(CYRILLIC);
    await expect(name).toHaveAttribute('data-locale', 'uk');
    await expect(overviewPage.name('male-A-2')).toContainText(CYRILLIC);

    await overviewPage.setLocale('en');
    await expect(name).toContainText('Band Squat');
  });

  test('tapping a row name flips only that row', async ({ overviewPage }) => {
    const first = overviewPage.name('male-A-1');
    const second = overviewPage.name('male-A-2');

    await first.click();
    await expect(first).toHaveAttribute('data-locale', 'uk');
    await expect(first).toContainText(CYRILLIC);
    await expect(second).toHaveAttribute('data-locale', 'en');
    await expect(second).not.toContainText(CYRILLIC);

    await first.click();
    await expect(first).toHaveAttribute('data-locale', 'en');
  });

  test('preview opens the exercise modal; Escape closes it', async ({ page, overviewPage }) => {
    await overviewPage.preview('male-A-1').click();
    await expect(overviewPage.modal).toBeVisible();
    await expect(overviewPage.modal).toHaveAttribute('aria-modal', 'true');
    await expect(overviewPage.modal.getByTestId(testIds.exerciseModal.title)).toContainText('Band Squat');
    await expect(overviewPage.modalFigure).toBeVisible();
    await expect(overviewPage.modalFigure.locator('svg').first()).toBeVisible();
    expect(await overviewPage.modalCues.getByRole('listitem').count()).toBeGreaterThan(0);
    // Focus moves into the dialog (close button).
    await expect(overviewPage.modal.getByTestId(testIds.exerciseModal.close)).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(overviewPage.modal).toBeHidden();
    // Focus is restored to the opener.
    await expect(overviewPage.preview('male-A-1')).toBeFocused();
  });

  test('superset row shows both parts', async ({ overviewPage }) => {
    const row = overviewPage.row('male-A-7');
    await expect(row).toContainText(/superset/i);
    await expect(overviewPage.name('male-A-7-0')).toBeVisible();
    await expect(overviewPage.name('male-A-7-1')).toBeVisible();
    await expect(overviewPage.name('male-A-7')).toHaveCount(0);
    await expect(row.locator(`[data-testid^="${testIds.overview.preview('male-A-7-')}"]`)).toHaveCount(2);
    await expect(overviewPage.sets('male-A-7')).toHaveText('3');
  });

  test('band chips render in the equipment column', async ({ overviewPage }) => {
    const equipment = overviewPage.equipment('male-A-1');
    // "5+3 or 5+4": band 5 appears in both alternatives.
    await expect(equipment.getByTestId(testIds.equipment.bandChip(5))).toHaveCount(2);
    await expect(equipment.getByTestId(testIds.equipment.bandChip(5)).first()).toHaveAccessibleName(/Band level 5/);
    await expect(equipment.getByTestId(testIds.equipment.bandChip(3))).toBeVisible();
    await expect(equipment.getByTestId(testIds.equipment.bandChip(4))).toBeVisible();
    // Plank uses no band → no band block.
    await expect(overviewPage.band('male-A-8')).toHaveCount(0);
  });
});

test.describe('overview layout', () => {
  for (const [profile, workout] of [
    ['male', 'A'],
    ['male', 'B'],
    ['female', 'A'],
    ['female', 'B'],
  ] as const) {
    test(`${profile} ${workout} fits a 375px phone without sideways scrolling`, async ({
      page,
      overviewPage,
    }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await overviewPage.goto(profile, workout);
      const width = await page.evaluate('document.documentElement.scrollWidth');
      expect(width).toBe(375);
    });
  }
});
