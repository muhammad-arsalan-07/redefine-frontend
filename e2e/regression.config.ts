import { defineConfig, devices } from '@playwright/test';
import type { RegressionEnv } from './regression.env';

const DEFAULT_FRONTEND_PORT = '3100';

export function frontendPortFromUrl(frontendUrl: string): string {
  const port = new URL(frontendUrl).port;
  return port || DEFAULT_FRONTEND_PORT;
}

/**
 * Build the frontend-only regression configuration from stack-provided values.
 *
 * No backend process is started here: the backend repository's
 * `npm run regression:stack` owns the disposable API/database stack. This
 * harness builds and serves the production frontend on the E2E frontend URL
 * (3100 by convention), pointing the rewrite and server fetches at the
 * E2E backend URL.
 */
export function createRegressionConfig(env: RegressionEnv) {
  const frontendPort = frontendPortFromUrl(env.frontendUrl);

  return defineConfig({
    testDir: './e2e',
    testMatch: /(?:regression|cr03-flow|cr03-security|cr04-flow)\.spec\.ts/,
    timeout: 180_000,
    expect: {
      timeout: 20_000,
    },
    fullyParallel: false,
    workers: 1,
    retries: 0,
    reporter: [['list']],
    globalTeardown: './e2e/regression.global-teardown.ts',
    use: {
      baseURL: env.frontendUrl,
      trace: 'retain-on-failure',
      screenshot: 'only-on-failure',
      video: 'off',
    },
    projects: [
      {
        name: 'chromium',
        use: { ...devices['Desktop Chrome'] },
      },
    ],
    webServer: [
      {
        command: `npm run build && npm run start -- --port ${frontendPort}`,
        cwd: '.',
        url: env.frontendUrl,
        reuseExistingServer: false,
        timeout: 600_000,
        env: {
          BACKEND_INTERNAL_URL: env.backendUrl,
          NEXT_PUBLIC_SITE_URL: env.frontendUrl,
        },
      },
    ],
  });
}
