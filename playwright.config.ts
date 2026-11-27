import { defineConfig, devices } from '@playwright/test';

/**
 * Smoke E2E suite. A backend HTTP API must already be running: pages backed by
 * `/api/v1/*` need it at runtime even though `next build` succeeds while it is
 * unreachable. The backend origin is taken from BACKEND_INTERNAL_URL or, when
 * a regression stack is running, E2E_BACKEND_URL (default http://localhost:4000).
 */
const backendUrl =
  process.env.BACKEND_INTERNAL_URL ??
  process.env.E2E_BACKEND_URL ??
  'http://localhost:4000';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      BACKEND_INTERNAL_URL: backendUrl,
    },
  },
});
