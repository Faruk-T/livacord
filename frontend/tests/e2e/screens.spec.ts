import { expect, type Page, test } from '@playwright/test';
import {
  expectNoHorizontalOverflow,
  seedPreferences,
  signIn,
  THEMES,
  trackPageErrors,
  VIEWPORTS,
} from './support/app';

interface Screen {
  readonly name: string;
  readonly open: (page: Page) => Promise<void>;
}

const SCREENS: readonly Screen[] = [
  {
    name: 'login',
    open: async (page) => {
      await page.goto('/#/login');
      await expect(page.locator('form button[type="submit"]')).toBeVisible();
    },
  },
  {
    name: 'register',
    open: async (page) => {
      await page.goto('/#/register');
      await expect(page.locator('input[name="confirm-password"]')).toBeVisible();
    },
  },
  {
    name: 'workspace',
    open: async (page) => {
      await signIn(page);
      await expect(page.locator('.lc-participant-grid, .lc-call-stage').first()).toBeVisible();
    },
  },
  {
    // Mockup 04: the workspace embedded in a host portal, signed in through the host bridge.
    name: 'embedded',
    open: async (page) => {
      await page.goto('/#/embedded');
      await expect(page.locator('[data-host-portal="true"]')).toBeVisible();
      await expect(page.locator('.lc-participant-grid, .lc-call-stage').first()).toBeVisible();
    },
  },
  {
    // Mockup 05: the HTTP 403 page shown for a private room without RBAC permission.
    name: 'forbidden',
    open: async (page) => {
      await signIn(page);
      await page.goto('/#/forbidden?room=yonetim-kurulu');
      await expect(page.locator('#lc-forbidden-heading')).toBeVisible();
    },
  },
];

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    test.describe(`${theme} · ${viewport.name} (${viewport.width}px)`, () => {
      test.use({ viewport: { width: viewport.width, height: viewport.height } });

      for (const screen of SCREENS) {
        test(`${screen.name} renders without overflow`, async ({ page }, testInfo) => {
          const errors = trackPageErrors(page);
          await seedPreferences(page, theme);
          await screen.open(page);

          await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
          await expectNoHorizontalOverflow(page);
          expect(errors).toEqual([]);

          // Saved for the side-by-side mockup review in docs/VERIFICATION.md.
          const shot = await page.screenshot();
          await testInfo.attach(`${screen.name}-${theme}-${viewport.name}`, {
            body: shot,
            contentType: 'image/png',
          });
        });
      }
    });
  }
}
