import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, apiRequest } from './client';
import { ApiError } from './errors';

const fetchMock = vi.fn();

function createResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => (name.toLowerCase() === 'content-type' ? 'application/json' : null),
    },
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('unwraps the success envelope and sends credentials + JSON body', async () => {
    fetchMock.mockResolvedValueOnce(createResponse({ success: true, data: { id: 'msg_1' } }));

    const result = await apiRequest<{ id: string }>('/contact-messages', {
      method: 'POST',
      body: { name: 'Ayesha' },
    });

    expect(result).toEqual({ id: 'msg_1' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v1/contact-messages');
    expect(init.credentials).toBe('include');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ name: 'Ayesha' }));
    expect(new Headers(init.headers).get('Content-Type')).toBe('application/json');
  });

  it('serializes query parameters and omits nullish values', async () => {
    fetchMock.mockResolvedValueOnce(createResponse({ success: true, data: [] }));

    await apiRequest('/programs', {
      query: {
        category: 'open-enrollment',
        page: 2,
        q: undefined,
        audience: null,
      },
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/programs?category=open-enrollment&page=2');
  });

  it('throws a typed ApiError with field details for error envelopes', async () => {
    fetchMock.mockResolvedValueOnce(
      createResponse(
        {
          success: false,
          statusCode: 422,
          error: 'Unprocessable Entity',
          message: 'Validation failed',
          details: [{ field: 'email', messages: ['email must be an email'] }],
          path: '/api/v1/contact-messages',
          timestamp: '2026-11-12T00:00:00.000Z',
        },
        422,
      ),
    );

    const error = await apiRequest('/contact-messages', { method: 'POST', body: {} }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(422);
    expect(apiError.message).toBe('Validation failed');
    expect(apiError.code).toBe('Unprocessable Entity');
    expect(apiError.fieldErrors).toEqual({ email: 'email must be an email' });
  });

  it('converts network failures into ApiError with status 0', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const error = await apiRequest('/contact-messages').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(0);
    expect((error as ApiError).code).toBe('NETWORK_ERROR');
  });

  it('returns non-enveloped success payloads unchanged', async () => {
    fetchMock.mockResolvedValueOnce(createResponse({ status: 'ok' }));

    await expect(apiRequest('/health')).resolves.toEqual({ status: 'ok' });
  });

  it('preserves envelope pagination metadata for paginated list requests', async () => {
    fetchMock.mockResolvedValueOnce(
      createResponse({
        success: true,
        data: [{ id: 'application-1' }],
        meta: { page: 1, limit: 10, total: 12, totalPages: 2 },
      }),
    );

    await expect(api.getWithMeta<{ id: string }[]>('/admin/trainer-applications')).resolves.toEqual({
      data: [{ id: 'application-1' }],
      meta: { page: 1, limit: 10, total: 12, totalPages: 2 },
    });
  });
});
