import { isApiError } from '@/lib/api/errors';

/**
 * Turns an API failure into a message that is safe to show publicly.
 *
 * Raw backend errors are never displayed: duplicate submissions, throttling and
 * unexpected failures each get their own friendly wording (blueprint section
 * 7.4, phase 12 rule "showing raw backend errors").
 */
export type SubmissionErrorKind = 'duplicate' | 'rate-limit' | 'validation' | 'generic';

export interface SubmissionError {
  kind: SubmissionErrorKind;
  message: string;
  /** Field-level messages coming from a 422 response. */
  fieldErrors: Record<string, string>;
}

export function resolveSubmissionError(
  error: unknown,
  messages: { duplicate?: string; rateLimit: string; validation: string; generic: string },
): SubmissionError {
  if (isApiError(error)) {
    if (error.status === 409 && messages.duplicate) {
      return { kind: 'duplicate', message: messages.duplicate, fieldErrors: {} };
    }

    if (error.status === 429) {
      return { kind: 'rate-limit', message: messages.rateLimit, fieldErrors: {} };
    }

    if (error.status === 422) {
      return { kind: 'validation', message: messages.validation, fieldErrors: error.fieldErrors };
    }
  }

  return { kind: 'generic', message: messages.generic, fieldErrors: {} };
}
