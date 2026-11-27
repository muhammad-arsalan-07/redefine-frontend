import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import globalTeardown from '../../e2e/regression.global-teardown';
import { createRegressionConfig, frontendPortFromUrl } from '../../e2e/regression.config';
import {
  REGRESSION_ENV_NAMES,
  readRegressionEnv,
  type RegressionEnv,
} from '../../e2e/regression.env';

const env: RegressionEnv = {
  backendUrl: 'http://127.0.0.1:4100',
  frontendUrl: 'http://localhost:3100',
  adminEmail: 'stack-admin@example.test',
  adminPassword: 'stack-provided-value',
};

describe('split-repository regression harness', () => {
  it('reads exactly the four stack-provided variables and fails clearly when one is missing', () => {
    expect([...REGRESSION_ENV_NAMES]).toEqual([
      'E2E_BACKEND_URL',
      'E2E_FRONTEND_URL',
      'E2E_ADMIN_EMAIL',
      'E2E_ADMIN_PASSWORD',
    ]);
    expect(
      readRegressionEnv({
        E2E_BACKEND_URL: env.backendUrl,
        E2E_FRONTEND_URL: env.frontendUrl,
        E2E_ADMIN_EMAIL: env.adminEmail,
        E2E_ADMIN_PASSWORD: env.adminPassword,
      }),
    ).toEqual(env);

    expect(() =>
      readRegressionEnv({
        E2E_BACKEND_URL: env.backendUrl,
        E2E_FRONTEND_URL: env.frontendUrl,
        E2E_ADMIN_EMAIL: '   ',
        E2E_ADMIN_PASSWORD: env.adminPassword,
      }),
    ).toThrow(/E2E_ADMIN_EMAIL.*regression:stack/);
  });

  it('starts only a production frontend server on the E2E frontend port', () => {
    const config = createRegressionConfig(env) as unknown as {
      webServer: Array<{ command: string; url: string }>;
    };

    expect(frontendPortFromUrl(env.frontendUrl)).toBe('3100');
    expect(config.webServer).toHaveLength(1);
    expect(config.webServer[0]).toMatchObject({
      command: 'npm run build && npm run start -- --port 3100',
      url: env.frontendUrl,
    });
  });

  it('passes the E2E backend URL through the rewrite and server-fetch environment', () => {
    const config = createRegressionConfig(env) as unknown as {
      use: { baseURL: string };
      webServer: Array<{ env?: Record<string, string> }>;
    };

    expect(config.use.baseURL).toBe(env.frontendUrl);
    expect(config.webServer[0].env).toEqual({
      BACKEND_INTERNAL_URL: env.backendUrl,
      NEXT_PUBLIC_SITE_URL: env.frontendUrl,
    });
  });

  it('leaves disposable database cleanup entirely to the backend stack', () => {
    const root = process.cwd();
    const sources = [
      path.resolve(root, 'e2e/regression.global-teardown.ts'),
      path.resolve(root, 'e2e/regression.config.ts'),
      path.resolve(root, 'playwright.regression.config.ts'),
    ]
      .map((file) => readFileSync(file, 'utf8'))
      .join('\n');

    expect(() => globalTeardown()).not.toThrow();
    expect(sources).not.toContain('execFileSync');
    expect(sources).not.toContain('regression-cleanup');
    expect(sources).not.toContain('REGRESSION_DB_NAME');
    expect(sources).not.toContain('JWT_SECRET');
  });
});
