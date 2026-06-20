import { test, expect } from '@playwright/test';

const MODULES = [
  { name: 'Principal', path: '/principal', search: 'Executive Console' },
  { name: 'Operativa', path: '/operativa/kanban', search: 'Kanban' },
  { name: 'Tesorería', path: '/tesoreria', search: 'Posición Global' },
  { name: 'Análisis', path: '/analisis', search: 'Executive Console' },
  { name: 'Cumplimiento', path: '/cumplimiento', search: 'Cumplimiento & Control' },
  { name: 'Configuración', path: '/configuracion/gobierno-maestros', search: 'Gobierno' }
];

test.describe('Main Modules Smoke Test', () => {
  for (const module of MODULES) {
    test(`should navigate to and render ${module.name} module`, async ({ page }) => {
      await page.goto(module.path);
      
      // Check for presence of main content container
      // Using a generic selector if available, or just checking for the expected text
      await expect(page.getByText(module.search, { exact: false }).first()).toBeVisible({ timeout: 10000 });
      
      // Ensure no standard error text or empty layout (simplified check)
      const errorText = page.getByText(/error|404|not found/i);
      await expect(errorText).not.toBeVisible();
    });
  }
});
