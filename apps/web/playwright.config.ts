import { defineConfig, devices } from '@playwright/test';

/**
 * Browser smoke tests against the production build (vite preview).
 * Uses the locally installed Google Chrome: no browser download needed.
 * Override with PLAYWRIGHT_CHROME_PATH=/path/to/chrome when Chrome is elsewhere.
 */
const executablePath = process.env.PLAYWRIGHT_CHROME_PATH;
const browser = executablePath ? { launchOptions: { executablePath } } : { channel: 'chrome' };

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...browser } },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        ...browser,
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
