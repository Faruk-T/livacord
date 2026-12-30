import { defineConfig, devices } from '@playwright/test';

const PORT = 5174;

/**
 * UI smoke tests (#17). They build the app, serve it with `vite preview` and check every
 * screen in both themes at the four breakpoints from the issue.
 *
 * First run: `npx playwright install chromium`, then `npm run test:e2e`.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...devices['Desktop Chrome'],
    // Lets environments without Playwright's bundled browser point at a local Chrome.
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {},
  },
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
