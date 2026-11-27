import type { ErrorEnvelope, ValidationErrorDetail } from '@/types/api';

interface ApiErrorOptions {
  code?: string;
  details?: ValidationErrorDetail[];
  cause?: unknown;
}

/**
 * Typed error raised by the API client. `details` carries the backend's
 * field-level validation messages so forms can map them back to inputs.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: ValidationErrorDetail[];

  constructor(message: string, status: number, options: ApiErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = options.code;
    this.details = options.details;
  }

  /** Build an ApiError from a parsed error envelope (or a partial one). */
  static fromEnvelope(envelope: Partial<ErrorEnvelope>, fallbackStatus = 500): ApiError {
    const status = typeof envelope.statusCode === 'number' ? envelope.statusCode : fallbackStatus;
    const message =
      typeof envelope.message === 'string' && envelope.message.length > 0
        ? envelope.message
        : 'Something went wrong. Please try again.';

    return new ApiError(message, status, {
      code: typeof envelope.error === 'string' ? envelope.error : undefined,
      details: Array.isArray(envelope.details) ? envelope.details : undefined,
    });
  }

  /** Network failures use status 0 and a stable code. */
  static network(cause?: unknown): ApiError {
    return new ApiError(
      'Unable to reach the server. Please check your connection and try again.',
      0,
      { code: 'NETWORK_ERROR', cause },
    );
  }

  /** First message per field, ready to feed into react-hook-form. */
  get fieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};

    for (const detail of this.details ?? []) {
      if (!errors[detail.field]) {
        errors[detail.field] = detail.messages[0] ?? 'Invalid value';
      }
    }

    return errors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  return isApiError(error) ? error.message : fallback;
}
