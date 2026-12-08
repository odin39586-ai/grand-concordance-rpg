import { test, expect } from '@playwright/test';

test('Version 2 third-person field screen is reachable from the existing game shell', async ({ page }) => {
  await page.goto('/');
  const entry = page.locator('#mainNav [data-view="field3d"]');
  await expect(entry).toBeVisible();
  await entry.click();
  await expect(page.locator('#view-field3d')).toHaveClass(/active/);
  await expect(page.getByRole('heading', { name: 'The Verdant Frontier' })).toBeVisible();
  await expect(page.locator('#gc3d-canvas')).toBeVisible();
  await expect(page.locator('#gc3d-objective')).toBeVisible();
  await expect(page.locator('#gc3d-controls')).toHaveCount(0); // controls are rendered as the .gc3d-controls panel
  await expect(page.locator('.gc3d-controls')).toBeVisible();
});
