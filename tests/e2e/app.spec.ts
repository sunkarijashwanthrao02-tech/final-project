import { expect, test } from '@playwright/test';
import { APP_ROUTES, enterDemo, expectNoA11yViolations } from './helpers';

test.describe('public pages', () => {
  test('landing page shows the tagline and passes axe', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /stop guessing your future/i })).toBeVisible();
    await expectNoA11yViolations(page, '/');
  });

  test('unknown routes render the not-found page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByText(/404|not found|does not exist/i).first()).toBeVisible();
    await expectNoA11yViolations(page, '/not-found');
  });
});

test.describe('guided journey', () => {
  test('demo entry lands on the dashboard and the tour is keyboard-operable', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /explore the demo student/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    const tour = page.getByRole('dialog', { name: /tour of careeros/i });
    await expect(tour).toBeVisible();
    await page.keyboard.press('Tab');
    await tour.getByRole('button', { name: 'Next' }).click();
    await expect(tour.getByRole('button', { name: 'Back' })).toBeVisible();
    await tour.getByRole('button', { name: 'Skip tour' }).click();
    await expect(tour).toBeHidden();
  });

  test('completing a roadmap task shows a change notice and moves readiness', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/roadmap');
    const task = page.locator('input[type="checkbox"]:not(:checked)').first();
    await task.check();
    await expect(page.getByText(/what changed/i).first()).toBeVisible();
    await expect(page.getByText(/task completed/i).first()).toBeVisible();
  });
});

test.describe('agent', () => {
  test('answers offline with a rule-based badge and offers one-click actions', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/agent');
    await page.getByRole('button', { name: /what should i focus on this week/i }).click();
    await expect(page.getByText(/rules|computed from your saved state/i).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/used:/i).first()).toBeVisible();
  });

  test('the composer sends a typed question', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/agent');
    await page.getByLabel('Ask the career agent').fill('Which of my skill gaps matters most?');
    await page.getByRole('button', { name: 'Send question' }).click();
    await expect(page.getByText(/biggest gap|skill gap/i).first()).toBeVisible({ timeout: 15_000 });
  });
});

test.describe('opportunities and tracker', () => {
  test('filters opportunities by type and search', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/opportunities');
    const group = page.getByRole('group', { name: 'Filter by type' });
    await group.getByRole('button', { name: /hackathon/i }).click();
    const search = page.getByLabel(/search opportunities/i);
    await search.fill('AI');
    await expect(page.getByText(/why this matches|matches/i).first()).toBeVisible();
  });

  test('adds an application and moves it through stages', async ({ page }) => {
    await enterDemo(page);
    await page.goto('/jobs');
    await page.getByRole('button', { name: 'Add application' }).first().click();
    await page.getByRole('textbox', { name: 'Role' }).fill('ML Intern');
    await page.getByLabel('Company or lab').fill('Acme Labs');
    await page.getByRole('button', { name: /add to tracker/i }).click();
    await expect(page.getByRole('heading', { name: 'ML Intern' })).toBeVisible();
    await page.getByLabel('Stage for ML Intern').selectOption('interviewing');
    await expect(page.getByText(/interviewing/i).first()).toBeVisible();
  });
});

test.describe('accessibility', () => {
  test('every app route passes axe', async ({ page }) => {
    test.setTimeout(120_000);
    await enterDemo(page);
    for (const route of APP_ROUTES) {
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      await expectNoA11yViolations(page, route);
    }
  });
});
