/**
 * Intentional no-op.
 *
 * The backend repository's `npm run regression:stack` owns the disposable
 * database and drops it when the stack is stopped. This frontend suite no
 * longer touches a database or a backend script.
 */
export default function globalTeardown(): void {
  // Nothing to clean up in this repository.
}
