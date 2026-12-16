import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { healthyApi, mockFetch } from '../../test/utils';
import { SystemStatusCard } from './SystemStatusCard';

describe('SystemStatusCard', () => {
  it('shows a loading state, then the API and database status', async () => {
    mockFetch(healthyApi);
    render(<SystemStatusCard />);

    expect(screen.getByRole('status')).toHaveTextContent('Checking services');
    const list = await screen.findByRole('list');
    expect(within(list).getByText('Online')).toBeInTheDocument();
    expect(within(list).getByText('Connected')).toBeInTheDocument();
    expect(within(list).getByText('3 ms')).toBeInTheDocument();
    expect(within(list).getByText('Up to date')).toBeInTheDocument();
  });

  it('reports an unavailable database from a 503 readiness response', async () => {
    mockFetch({
      ...healthyApi,
      '/api/health/ready': () =>
        Response.json(
          {
            status: 'not_ready',
            service: 'phlexcity-api',
            checks: {
              database: { status: 'down' },
              migrations: { status: 'unknown', pending: [] },
            },
            timestamp: '',
          },
          { status: 503 },
        ),
    });
    render(<SystemStatusCard />);
    expect(await screen.findByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });

  it('shows an error state when the API is unreachable and recovers on retry', async () => {
    const fetchSpy = mockFetch({});
    render(<SystemStatusCard />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('API unreachable');

    fetchSpy.mockRestore();
    mockFetch(healthyApi);
    await userEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Online')).toBeInTheDocument();
  });
});
