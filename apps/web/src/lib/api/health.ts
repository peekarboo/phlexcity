import { api } from './client';

export interface HealthResponse {
  status: 'ok';
  service: string;
  database: 'up' | 'down';
  timestamp: string;
}

export interface ReadinessResponse {
  status: 'ready' | 'not_ready';
  service: string;
  checks: {
    database: { status: 'up' | 'down'; latencyMs?: number; error?: string };
    migrations: { status: 'up' | 'pending' | 'unknown'; pending: string[] };
  };
  timestamp: string;
}

export const healthApi = {
  /** Liveness: the API process is serving requests. */
  live: (signal?: AbortSignal) => api.get<HealthResponse>('health', { signal }),
  /** Readiness: PostgreSQL reachable and migrations applied. 503 still returns a body. */
  ready: (signal?: AbortSignal) =>
    api.get<ReadinessResponse>('health/ready', { signal, acceptStatuses: [503] }),
};
