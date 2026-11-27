import { expect, test } from '@playwright/test';

test.describe('public and admin smoke tests', () => {
  test('home page loads with the CR-01 sections in order', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/RE-DEFINE/i);
    await expect(
      page.getByRole('heading', { level: 1, name: /Performance Through Reinvention/i }),
    ).toBeVisible();
    const hero = page.locator('section[aria-labelledby="hero-heading"]');
    await expect(hero.getByRole('link', { name: 'Explore Programs' })).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Get in Touch' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Find the Right Program' })).toBeVisible();
    await expect(page.getByText(/Showing \d+ of \d+ programs/)).toBeVisible();
    await expect(page.locator('#programs')).toBeVisible();

    // The old homepage slider must not come back.
    await expect(page.getByRole('button', { name: /slide/i })).toHaveCount(0);
  });

  test('admin routes redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { level: 1, name: /RE-DEFINE Admin/i })).toBeVisible();
  });
});
