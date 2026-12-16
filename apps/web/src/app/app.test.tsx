import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { expectNoA11yViolations, healthyApi, mockFetch, renderApp } from '../test/utils';

const pages = [
  { path: '/', heading: /A city of shared spaces/, title: 'Home · Phlexcity' },
  { path: '/explore', heading: 'Explore', title: 'Explore · Phlexcity' },
  { path: '/hangout', heading: 'Hangout', title: 'Hangout · Phlexcity' },
  { path: '/events', heading: 'Events', title: 'Events · Phlexcity' },
  { path: '/messages', heading: 'Messages', title: 'Messages · Phlexcity' },
  { path: '/profile', heading: 'Profile', title: 'Profile · Phlexcity' },
];

beforeEach(() => {
  mockFetch(healthyApi);
});

describe('routing', () => {
  it.each(pages)('renders $path with its heading, title and no a11y violations', async (page) => {
    const { container } = renderApp(page.path);
    expect(screen.getByRole('heading', { level: 1, name: page.heading })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(page.title));
    if (page.path === '/') await screen.findByText('Online'); // let the status card settle
    await expectNoA11yViolations(container);
  });

  it('shows a not-found page for unknown routes', () => {
    renderApp('/no/such/place');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
  });
});

describe('app shell', () => {
  it('has landmarks and a skip link', () => {
    renderApp('/events');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#main-content',
    );
  });

  it('navigates from the sidebar, marks the current page and focuses main', async () => {
    const { user } = renderApp('/');
    const nav = screen.getByRole('navigation', { name: 'Main' });

    await user.click(within(nav).getByRole('link', { name: 'Events' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Events' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Events' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('opens the mobile navigation drawer and closes it after navigating', async () => {
    const { user } = renderApp('/');
    const menuButton = screen.getByRole('button', { name: 'Open navigation' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const drawer = screen.getByRole('dialog', { name: 'Navigation' });

    await user.click(within(drawer).getByRole('link', { name: 'Messages' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Messages' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument();
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the roadmap modal from the home page', async () => {
    const { user } = renderApp('/');
    await user.click(screen.getByRole('button', { name: 'What’s coming' }));
    const dialog = screen.getByRole('dialog', { name: 'What’s coming to Phlexcity' });
    expect(within(dialog).getAllByRole('listitem')).toHaveLength(4);
    await user.click(within(dialog).getByRole('button', { name: 'Got it' }));
    expect(
      screen.queryByRole('dialog', { name: 'What’s coming to Phlexcity' }),
    ).not.toBeInTheDocument();
  });
});
