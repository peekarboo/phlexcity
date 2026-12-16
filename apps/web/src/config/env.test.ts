import { describe, expect, it } from 'vitest';
import { EnvConfigError, readEnv } from './env';

describe('readEnv', () => {
  it('uses defaults', () => {
    expect(readEnv({})).toEqual({ apiBaseUrl: '', apiTimeoutMs: 10_000, mode: 'development' });
  });

  it('normalises the base URL and parses the timeout', () => {
    expect(
      readEnv({
        VITE_API_BASE_URL: 'https://api.example.com/',
        VITE_API_TIMEOUT_MS: '2500',
        MODE: 'production',
      }),
    ).toEqual({ apiBaseUrl: 'https://api.example.com', apiTimeoutMs: 2500, mode: 'production' });
  });

  it('rejects invalid values', () => {
    expect(() => readEnv({ VITE_API_BASE_URL: 'api.example.com' })).toThrow(EnvConfigError);
    expect(() => readEnv({ VITE_API_TIMEOUT_MS: '-5' })).toThrow(EnvConfigError);
  });
});
