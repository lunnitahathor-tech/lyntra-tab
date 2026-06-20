import { test, expect } from '@playwright/test';

test.describe('App Shell Smoke Test', () => {
  test.beforeEach(async ({ page }) => {
    // Note: If authentication is required, we would handle it here or in a global setup.
    // For now, we attempt to reach the dashboard.
    await page.goto('/principal');
  });

  test('should render the sidebar and logo', async ({ page }) => {
    // Check for sidebar presence
    const sidebar = page.locator('aside.sidebar');
    await expect(sidebar).toBeVisible();

    // Check for logo
    const logo = page.locator('img[alt="Lyntra Logo"], .logo-text'); // Adjust based on actual Logo component
    // If it's a component like <Logo />, we might look for certain text or classes.
    await expect(page.getByText('Lyntra OS', { exact: false })).toBeVisible();
  });

  test('should allow expanding and collapsing the sidebar', async ({ page }) => {
    const sidebar = page.locator('aside.sidebar');
    const toggleButton = sidebar.locator('button').first(); // Adjust based on Sidebar.tsx structure

    // Initial state (collapsed by default in recent changes)
    await expect(sidebar).toHaveClass(/w-20/);

    // Expand
    await toggleButton.click();
    await expect(sidebar).toHaveClass(/w-64/);

    // Collapse
    await toggleButton.click();
    await expect(sidebar).toHaveClass(/w-20/);
  });
});
