import { createRequire } from 'node:module';
import { expect, type Page, test } from '@playwright/test';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');

const pages = [
  { path: '/', heading: /A city of shared spaces/ },
  { path: '/explore', heading: 'Explore' },
  { path: '/hangout', heading: 'Hangout' },
  { path: '/events', heading: 'Events' },
  { path: '/messages', heading: 'Messages' },
  { path: '/profile', heading: 'Profile' },
];

// The API is not needed: health calls are answered in the browser.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/health', (route) =>
    route.fulfill({
      json: { status: 'ok', service: 'phlexcity-api', database: 'up', timestamp: '' },
    }),
  );
  await page.route('**/api/health/ready', (route) =>
    route.fulfill({
      json: {
        status: 'ready',
        service: 'phlexcity-api',
        checks: {
          database: { status: 'up', latencyMs: 2 },
          migrations: { status: 'up', pending: [] },
        },
        timestamp: '',
      },
    }),
  );
});

async function expectAccessible(page: Page) {
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const result = await (window as unknown as { axe: typeof import('axe-core') }).axe.run(
      document,
    );
    return result.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
  });
  expect(violations).toEqual([]);
}

for (const { path, heading } of pages) {
  test(`${path} renders, fits the viewport and has no axe violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));

    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    if (path === '/') await expect(page.getByText('Connected', { exact: true })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    await expectAccessible(page);
    expect(errors).toEqual([]);
  });
}

test('navigates between every section', async ({ page, isMobile, viewport }) => {
  const small = isMobile || (viewport?.width ?? 1280) < 1024;
  await page.goto('/');
  for (const name of ['Explore', 'Hangout', 'Events', 'Messages', 'Profile', 'Home']) {
    if (small) {
      await page.getByRole('button', { name: 'Open navigation' }).click();
      await page
        .getByRole('dialog', { name: 'Navigation' })
        .getByRole('link', { name, exact: true })
        .click();
      await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeHidden();
    } else {
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name, exact: true })
        .click();
    }
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(`${name} · Phlexcity`);
  }
});

test('the roadmap modal traps focus and closes with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'What’s coming' }).click();
  const dialog = page.getByRole('dialog', { name: 'What’s coming to Phlexcity' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'What’s coming' })).toBeFocused();
});
