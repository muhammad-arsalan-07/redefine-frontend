/**
 * Environment contract for the split-repository regression harness.
 *
 * The disposable backend stack is owned by the backend repository's
 * `npm run regression:stack`. That command prints exactly the four values
 * consumed here. This file intentionally contains no backend secret, JWT
 * value, SQL database name or admin credential.
 */
export const REGRESSION_ENV_NAMES = [
  'E2E_BACKEND_URL',
  'E2E_FRONTEND_URL',
  'E2E_ADMIN_EMAIL',
  'E2E_ADMIN_PASSWORD',
] as const;

export interface RegressionEnv {
  backendUrl: string;
  frontendUrl: string;
  adminEmail: string;
  adminPassword: string;
}

/** Read and validate the four stack-provided regression values. */
export function readRegressionEnv(
  source: Record<string, string | undefined> = process.env,
): RegressionEnv {
  const missing = REGRESSION_ENV_NAMES.filter((name) => {
    const value = source[name];
    return value === undefined || value.trim().length === 0;
  });

  if (missing.length > 0) {
    throw new Error(
      `Missing required regression environment variable(s): ${missing.join(', ')}. ` +
        'Start the backend repository with `npm run regression:stack` and export the ' +
        'four E2E_* values it prints before running the frontend regression suite.',
    );
  }

  return {
    backendUrl: (source.E2E_BACKEND_URL as string).trim(),
    frontendUrl: (source.E2E_FRONTEND_URL as string).trim(),
    adminEmail: (source.E2E_ADMIN_EMAIL as string).trim(),
    adminPassword: source.E2E_ADMIN_PASSWORD as string,
  };
}
