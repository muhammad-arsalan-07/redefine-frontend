import { createRegressionConfig } from './e2e/regression.config';
import { readRegressionEnv } from './e2e/regression.env';

/**
 * CR-03/CR-04 regression suite.
 *
 * Requires the backend repository's `npm run regression:stack` to be running
 * and its four E2E_* values to be exported in this shell. The stack owns the
 * disposable database; this config only builds and serves the frontend.
 */
export default createRegressionConfig(readRegressionEnv());

export { createRegressionConfig } from './e2e/regression.config';
export { readRegressionEnv, REGRESSION_ENV_NAMES } from './e2e/regression.env';
export type { RegressionEnv } from './e2e/regression.env';
