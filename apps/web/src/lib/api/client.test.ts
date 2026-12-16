import { describe, expect, it, vi } from 'vitest';
import { buildUrl, createApiClient } from './client';
import { ApiError } from './errors';

const json = (body: unknown, init?: ResponseInit) => Response.json(body, init);

function clientWith(
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response>,
  timeoutMs = 1000,
) {
  const fetchSpy = vi.fn(fetchImpl);
  return {
    client: createApiClient({ baseUrl: '', timeoutMs, fetch: fetchSpy as typeof fetch }),
    fetchSpy,
  };
}

describe('buildUrl', () => {
  it('joins base, /api prefix, path and query', () => {
    expect(buildUrl('', 'health')).toBe('/api/health');
    expect(
      buildUrl('https://api.example.com/', '/rooms', { page: 2, q: 'a b', skip: undefined }),
    ).toBe('https://api.example.com/api/rooms?page=2&q=a+b');
  });
});

describe('createApiClient', () => {
  it('returns parsed JSON and sends JSON bodies', async () => {
    const { client, fetchSpy } = clientWith(async () => json({ ok: true }));
    await expect(client.post('things', { name: 'x' })).resolves.toEqual({ ok: true });

    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe('/api/things');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe('{"name":"x"}');
    expect((init?.headers as Record<string, string>)['Content-Type']).toBe('application/json');
  });

  it('maps the API error body to ApiError', async () => {
    const { client } = clientWith(async () =>
      json(
        {
          statusCode: 400,
          code: 'VALIDATION_FAILED',
          error: 'Bad Request',
          message: 'Request validation failed',
          details: [{ field: 'name', messages: ['name is too short'] }],
          path: '/api/things',
          timestamp: '',
          requestId: 'req-42',
        },
        { status: 400 },
      ),
    );
    const error = await client.get('things').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_FAILED',
      requestId: 'req-42',
      details: [{ field: 'name', messages: ['name is too short'] }],
      isRetryable: false,
    });
  });

  it('handles non-JSON error responses', async () => {
    const { client } = clientWith(
      async () => new Response('<html>Bad gateway</html>', { status: 502 }),
    );
    await expect(client.get('x')).rejects.toMatchObject({
      status: 502,
      code: 'INTERNAL_ERROR',
      isRetryable: true,
    });
  });

  it('returns accepted non-2xx bodies instead of throwing', async () => {
    const { client } = clientWith(async () => json({ status: 'not_ready' }, { status: 503 }));
    await expect(client.get('health/ready', { acceptStatuses: [503] })).resolves.toEqual({
      status: 'not_ready',
    });
  });

  it('reports network failures', async () => {
    const { client } = clientWith(async () => {
      throw new TypeError('Failed to fetch');
    });
    await expect(client.get('x')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });

  it('times out slow requests', async () => {
    const { client } = clientWith(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
      20,
    );
    await expect(client.get('slow')).rejects.toMatchObject({ code: 'TIMEOUT' });
  });

  it('propagates caller cancellation as an AbortError', async () => {
    const controller = new AbortController();
    const { client } = clientWith(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(new DOMException('Aborted', 'AbortError')),
          );
        }),
    );
    const pending = client.get('slow', { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('returns undefined for 204 responses', async () => {
    const { client } = clientWith(async () => new Response(null, { status: 204 }));
    await expect(client.delete('things/1')).resolves.toBeUndefined();
  });
});
