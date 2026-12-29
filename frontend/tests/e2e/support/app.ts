import { expect, type Page } from '@playwright/test';

export type Theme = 'dark' | 'light';
export type Locale = 'tr' | 'en';

/** The four breakpoints from #17. */
export const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

export const THEMES: readonly Theme[] = ['dark', 'light'];

const THEME_KEY = 'livacord_workspace_theme';
const LOCALE_KEY = 'livacord_workspace_locale';

/** Seeds the saved preferences before the app boots, like a returning user. */
export async function seedPreferences(page: Page, theme: Theme, locale: Locale = 'tr') {
  await page.addInitScript(
    ([themeKey, themeValue, localeKey, localeValue]) => {
      if (!sessionStorage.getItem('lc-e2e-seeded')) {
        localStorage.setItem(themeKey, themeValue);
        localStorage.setItem(localeKey, localeValue);
        sessionStorage.setItem('lc-e2e-seeded', '1');
      }
    },
    [THEME_KEY, theme, LOCALE_KEY, locale] as const,
  );
}

/** Signs in through the real login form; the M1 mock adapter accepts any valid input. */
export async function signIn(page: Page) {
  await page.goto('/#/login');
  await page.locator('input[name="email"]').fill('kerem@livacord.dev');
  await page.locator('input[name="password"]').fill('gizlisifre1');
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/#\/workspace/);
}

/** Fails if the page can be scrolled sideways, i.e. something overflows the viewport. */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return document.documentElement.scrollWidth - width;
  });
  expect(overflow, 'page is wider than the viewport').toBeLessThanOrEqual(1);
}

/** Collects uncaught exceptions so a crashed screen fails the test. */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}
