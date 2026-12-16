/**
 * Frontend runtime configuration, read once from Vite's import.meta.env.
 * Only VITE_* variables reach the browser: never put secrets here.
 */
export interface AppEnv {
  /** Origin of the API, without trailing slash. Empty means same origin (dev proxy). */
  apiBaseUrl: string;
  /** Request timeout for API calls in milliseconds. */
  apiTimeoutMs: number;
  /** Vite mode: development | production | test. */
  mode: string;
}

export class EnvConfigError extends Error {
  constructor(message: string) {
    super(`Invalid frontend configuration: ${message}`);
    this.name = 'EnvConfigError';
  }
}

type RawEnv = Partial<Record<string, string | boolean | undefined>>;

export function readEnv(raw: RawEnv): AppEnv {
  const baseUrl = String(raw.VITE_API_BASE_URL ?? '').trim();
  if (baseUrl && !/^https?:\/\/[^/\s]+/.test(baseUrl)) {
    throw new EnvConfigError(`VITE_API_BASE_URL must be an http(s) URL, got "${baseUrl}"`);
  }

  const timeoutRaw = String(raw.VITE_API_TIMEOUT_MS ?? '').trim();
  const timeout = timeoutRaw === '' ? 10_000 : Number(timeoutRaw);
  if (!Number.isInteger(timeout) || timeout <= 0) {
    throw new EnvConfigError(`VITE_API_TIMEOUT_MS must be a positive integer, got "${timeoutRaw}"`);
  }

  return {
    apiBaseUrl: baseUrl.replace(/\/+$/, ''),
    apiTimeoutMs: timeout,
    mode: String(raw.MODE ?? 'development'),
  };
}

export const env: AppEnv = readEnv(import.meta.env);
