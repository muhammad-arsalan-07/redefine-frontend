import type { ErrorEnvelope, PaginationMeta, SuccessEnvelope } from '@/types/api';
import { ApiError } from './errors';

export const API_BASE_URL = '/api/v1';

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiResponse<T> {
  data: T;
  meta?: PaginationMeta;
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  /** JSON request body — serialized automatically. */
  body?: unknown;
  /** Query parameters; null/undefined values are omitted. */
  query?: Record<string, QueryValue>;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  if (!query) return url;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    params.set(key, String(value));
  }

  const queryString = params.toString();
  return queryString ? `${url}?${queryString}` : url;
}

function isSuccessEnvelope(value: unknown): value is SuccessEnvelope<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as { success?: unknown }).success === true &&
    'data' in value
  );
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  const text = await response.text();
  return text.length > 0 ? text : undefined;
}

/**
 * Fetch wrapper for the public API: always sends cookies, prefixes `/api/v1`,
 * parses the `{ success, data }` envelope, and throws a typed `ApiError` for
 * non-2xx responses or network failures.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  includeMeta = false,
): Promise<T | ApiResponse<T>> {
  const { body, query, headers, ...init } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const hasJsonBody = body !== undefined && !isFormData;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) requestHeaders.set('Accept', 'application/json');
  if (hasJsonBody && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...init,
      credentials: 'include',
      headers: requestHeaders,
      body: isFormData ? (body as FormData) : hasJsonBody ? JSON.stringify(body) : undefined,
    });
  } catch (cause) {
    throw ApiError.network(cause);
  }

  const payload = await readResponseBody(response);

  if (!response.ok) {
    const envelope =
      typeof payload === 'object' && payload !== null ? (payload as Partial<ErrorEnvelope>) : {};
    throw ApiError.fromEnvelope(envelope, response.status);
  }

  if (isSuccessEnvelope(payload)) {
    return includeMeta
      ? { data: payload.data as T, meta: payload.meta }
      : (payload.data as T);
  }

  return includeMeta ? { data: payload as T } : (payload as T);
}

export const api = {
  get<T>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'method'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'GET' }) as Promise<T>;
  },
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>,
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'POST', body }) as Promise<T>;
  },
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>,
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'PATCH', body }) as Promise<T>;
  },
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>,
  ): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'PUT', body }) as Promise<T>;
  },
  getWithMeta<T>(
    path: string,
    options?: Omit<ApiRequestOptions, 'body' | 'method'>,
  ): Promise<ApiResponse<T>> {
    return apiRequest<T>(path, { ...options, method: 'GET' }, true) as Promise<ApiResponse<T>>;
  },
  delete<T>(path: string, options?: Omit<ApiRequestOptions, 'body' | 'method'>): Promise<T> {
    return apiRequest<T>(path, { ...options, method: 'DELETE' }) as Promise<T>;
  },
};
