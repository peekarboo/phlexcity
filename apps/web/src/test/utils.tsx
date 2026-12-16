import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, vi } from 'vitest';
import { routes } from '../app/routes';

/** Renders the full app (shell + routes) at the given path. */
export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const user = userEvent.setup();
  return { user, router, ...render(<RouterProvider router={router} />) };
}

type Handler = (url: string, init?: RequestInit) => Response | Promise<Response>;

/** Routes fetch calls to handlers keyed by URL path. Unknown paths reject like a network error. */
export function mockFetch(handlers: Record<string, Handler>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const path = url.replace(/^https?:\/\/[^/]+/, '').split('?')[0] ?? url;
    const handler = handlers[path];
    if (!handler) throw new TypeError(`Failed to fetch ${url}`);
    return handler(url, init);
  });
}

export const healthyApi = {
  '/api/health': () =>
    Response.json({ status: 'ok', service: 'phlexcity-api', database: 'up', timestamp: '' }),
  '/api/health/ready': () =>
    Response.json({
      status: 'ready',
      service: 'phlexcity-api',
      checks: {
        database: { status: 'up', latencyMs: 3 },
        migrations: { status: 'up', pending: [] },
      },
      timestamp: '',
    }),
};

/** Fails the test on any axe violation. Colour contrast is checked in the Playwright suite. */
export async function expectNoA11yViolations(container: Element) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
  expect(summary).toEqual([]);
}
