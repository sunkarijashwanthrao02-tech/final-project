import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Every in-app route that requires a session. */
export const APP_ROUTES = [
  '/dashboard',
  '/discover',
  '/roadmap',
  '/learn',
  '/build',
  '/opportunities',
  '/identity',
  '/jobs',
  '/agent',
  '/assessment',
  '/interview',
  '/profile',
  '/settings',
  '/impact',
] as const;

/** Opens the app as the demo student and dismisses the guided tour. */
export async function enterDemo(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: /explore the demo student/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  const skip = page.getByRole('button', { name: 'Skip tour' });
  if (await skip.isVisible().catch(() => false)) {
    await skip.click();
  }
}

/** Fails the test with the axe violation summary when a route is not accessible. */
export async function expectNoA11yViolations(page: Page, context: string): Promise<void> {
  await page.waitForTimeout(400);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const summary = results.violations.map(
    (violation) => `${violation.id} (${violation.impact}): ${violation.nodes.length} nodes`,
  );
  expect(summary, `${context} accessibility violations`).toEqual([]);
}
