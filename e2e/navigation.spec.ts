import { expect, test } from './fixtures';

const maleAIds = Array.from({ length: 8 }, (_, i) => `male-A-${i + 1}`);
const femaleBIds = Array.from({ length: 7 }, (_, i) => `female-B-${i + 1}`);

test.describe('navigation', () => {
  test('home → Male → Workout A shows the 8 male A rows', async ({ page, profilePage, workoutSelectPage, overviewPage }) => {
    await profilePage.goto();
    await expect(profilePage.title).toHaveText('Band Trainer');
    await expect(profilePage.back).toHaveCount(0);

    await profilePage.choose('male');
    await expect(page).toHaveURL(/#\/male$/);
    await expect(workoutSelectPage.title).toHaveText('Male');

    await workoutSelectPage.choose('A');
    await expect(page).toHaveURL(/#\/male\/A$/);
    await expect(overviewPage.title).toHaveText('Male · Workout A');
    await expect(overviewPage.rows).toHaveCount(8);
    for (const id of maleAIds) await expect(overviewPage.row(id)).toBeVisible();
  });

  test('home → Female → Workout B shows the 7 female B rows', async ({ profilePage, workoutSelectPage, overviewPage }) => {
    await profilePage.goto();
    await profilePage.choose('female');
    await workoutSelectPage.choose('B');
    await expect(overviewPage.title).toHaveText('Female · Workout B');
    await expect(overviewPage.rows).toHaveCount(7);
    for (const id of femaleBIds) await expect(overviewPage.row(id)).toBeAttached();
  });

  test('header back button walks up the hierarchy', async ({ page, overviewPage, workoutSelectPage, profilePage }) => {
    await overviewPage.goto('male', 'A');
    await overviewPage.goBack();
    await expect(page).toHaveURL(/#\/male$/);
    await expect(workoutSelectPage.option('B')).toBeVisible();

    await workoutSelectPage.goBack();
    await expect(page).toHaveURL(/#\/$/);
    await expect(profilePage.option('female')).toBeVisible();
  });

  test('invalid routes redirect', async ({ page, profilePage, workoutSelectPage }) => {
    await page.goto('./#/nobody');
    await expect(profilePage.option('male')).toBeVisible();
    await expect(page).toHaveURL(/#\/$/);

    await page.goto('./#/some/deep/unknown/path');
    await expect(profilePage.option('male')).toBeVisible();
    await expect(page).toHaveURL(/#\/$/);

    // Valid profile, unknown workout → the profile's workout picker.
    await page.goto('./#/female/Z');
    await expect(workoutSelectPage.option('A')).toBeVisible();
    await expect(page).toHaveURL(/#\/female$/);
  });
});
