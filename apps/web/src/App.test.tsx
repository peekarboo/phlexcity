import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from './App.tsx';

function mockFetch(response: Response | Error) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(() =>
      response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
    );
}

describe('App', () => {
  it('displays the Phlexcity name', () => {
    mockFetch(Response.json({ status: 'ok', service: 'phlexcity-api', database: 'down' }));
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Phlexcity' })).toBeInTheDocument();
  });

  it('calls the backend health endpoint', async () => {
    const fetchSpy = mockFetch(
      Response.json({ status: 'ok', service: 'phlexcity-api', database: 'up' }),
    );
    render(<App />);

    expect(fetchSpy).toHaveBeenCalledWith('/api/health', expect.anything());
    await waitFor(() => expect(screen.getByRole('main')).toHaveAttribute('data-api-status', 'ok'));
  });

  it('flags an unreachable backend', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockFetch(new TypeError('Failed to fetch'));
    render(<App />);

    await waitFor(() =>
      expect(screen.getByRole('main')).toHaveAttribute('data-api-status', 'error'),
    );
  });
});
