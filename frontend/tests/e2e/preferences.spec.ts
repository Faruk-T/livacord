import { expect, test } from '@playwright/test';
import { expectNoHorizontalOverflow, seedPreferences, signIn, VIEWPORTS } from './support/app';

const MOBILE = VIEWPORTS.find((viewport) => viewport.name === 'mobile') ?? VIEWPORTS[0];

test.describe('language and theme preferences', () => {
  test('switches to English, keeps it after a reload and does not overflow on mobile', async ({
    page,
  }) => {
    await page.setViewportSize({ width: MOBILE.width, height: MOBILE.height });
    await seedPreferences(page, 'dark', 'tr');
    await page.goto('/#/login');
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');

    await page.getByRole('button', { name: 'Dili İngilizce (EN) yap' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('form button[type="submit"]')).toHaveText(/\S/);
    await expectNoHorizontalOverflow(page);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/#/register');
    await expectNoHorizontalOverflow(page);
  });

  test('keeps the English workspace inside the mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: MOBILE.width, height: MOBILE.height });
    await seedPreferences(page, 'light', 'en');
    await signIn(page);
    await expectNoHorizontalOverflow(page);
  });

  test('toggles the theme and keeps it after a reload', async ({ page }) => {
    await seedPreferences(page, 'dark', 'tr');
    await page.goto('/#/login');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('button', { name: 'Aydınlık temaya geç' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});
