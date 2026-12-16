import { env } from '../../config/env';
import { ApiError, isApiErrorBody } from './errors';

export type QueryValue = string | number | boolean | null | undefined;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Serialised as JSON. */
  body?: unknown;
  query?: Record<string, QueryValue>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** Non-2xx statuses whose JSON body should be returned instead of thrown (e.g. 503 readiness). */
  acceptStatuses?: number[];
}

export interface ApiClientConfig {
  baseUrl: string;
  timeoutMs: number;
  fetch?: typeof fetch;
}

export interface ApiClient {
  request<T>(path: string, options?: RequestOptions): Promise<T>;
  get<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T>;
  post<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T>;
  put<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T>;
  patch<T>(
    path: string,
    body?: unknown,
    options?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T>;
  delete<T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<T>;
}

/**
 * Single entry point for HTTP calls to the Phlexcity API. Paths are relative to
 * /api. Every failure is surfaced as an ApiError with a stable `code`.
 */
export function createApiClient(config: ApiClientConfig): ApiClient {
  const doFetch =
    config.fetch ?? ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = buildUrl(config.baseUrl, path, options.query);
    const { signal, cleanup, timedOut } = withTimeout(
      options.signal,
      options.timeoutMs ?? config.timeoutMs,
    );
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';

    let response: Response;
    try {
      response = await doFetch(url, {
        method: options.method ?? 'GET',
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal,
      });
    } catch (cause) {
      cleanup();
      if (timedOut()) {
        throw new ApiError({ message: 'The request timed out', status: 0, code: 'TIMEOUT', cause });
      }
      if (options.signal?.aborted) throw cause; // caller cancelled: propagate the AbortError
      throw new ApiError({
        message: 'Could not reach the Phlexcity API',
        status: 0,
        code: 'NETWORK_ERROR',
        cause,
      });
    }
    cleanup();

    const payload = await readJson(response);
    if (response.ok || options.acceptStatuses?.includes(response.status)) {
      return payload as T;
    }
    if (isApiErrorBody(payload)) {
      throw new ApiError({
        message: payload.message,
        status: response.status,
        code: payload.code,
        details: payload.details,
        requestId: payload.requestId ?? response.headers.get('x-request-id') ?? undefined,
      });
    }
    throw new ApiError({
      message: `Request failed with HTTP ${response.status}`,
      status: response.status,
      code: response.status >= 500 ? 'INTERNAL_ERROR' : 'INVALID_RESPONSE',
      requestId: response.headers.get('x-request-id') ?? undefined,
    });
  }

  return {
    request,
    get: (path, options) => request(path, { ...options, method: 'GET' }),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
  };
}

export function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, QueryValue>,
): string {
  const cleanPath = path.replace(/^\/+/, '');
  const url = `${baseUrl.replace(/\/+$/, '')}/api/${cleanPath}`;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) params.append(key, String(value));
  }
  const search = params.toString();
  return search ? `${url}?${search}` : url;
}

function withTimeout(outer: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController();
  let expired = false;
  const timer = setTimeout(() => {
    expired = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  if (outer?.aborted) controller.abort();
  outer?.addEventListener('abort', onAbort, { once: true });
  return {
    signal: controller.signal,
    timedOut: () => expired,
    cleanup: () => {
      clearTimeout(timer);
      outer?.removeEventListener('abort', onAbort);
    },
  };
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    if (response.ok) {
      throw new ApiError({
        message: 'The API returned a response that is not JSON',
        status: response.status,
        code: 'INVALID_RESPONSE',
      });
    }
    return undefined;
  }
}

/** The app-wide client, configured from environment variables. */
export const api = createApiClient({ baseUrl: env.apiBaseUrl, timeoutMs: env.apiTimeoutMs });
