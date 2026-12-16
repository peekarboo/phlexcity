export interface HealthResponse {
  status: 'ok';
  service: string;
  database: 'up' | 'down';
  timestamp: string;
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

/** Calls the backend health check. Uses the Vite dev proxy unless VITE_API_BASE_URL is set. */
export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${baseUrl}/api/health`, { signal });
  if (!response.ok) {
    throw new Error(`Health check failed with HTTP ${response.status}`);
  }
  return (await response.json()) as HealthResponse;
}
