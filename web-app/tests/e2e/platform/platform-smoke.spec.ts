import { test, expect } from '@playwright/test';
import * as path from 'path';

// Utiliza la sesión persistente generada por auth.setup.ts
test.use({ storageState: path.join(__dirname, '../../auth.json') });

test.describe('Platform SRE Smoke Test', () => {

    test('Should load global dashboard and core metrics', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('h1').filter({ hasText: /Lyntra OS V2/i })).toBeVisible({ timeout: 15000 });
        // Core validation, basic company context selection is available
        await expect(page.locator('text=Balance Total')).toBeVisible();
    });

    test('Should verify Treasury operative views are accessible', async ({ page }) => {
        await page.goto('/treasury/positions');
        await expect(page.locator('text=Posición Global')).toBeVisible();
        await expect(page.locator('table')).toBeVisible();
    });

    test('Should verify Automation Workers SRE dashboard is accessible', async ({ page }) => {
         await page.goto('/automation');
         await expect(page.locator('text=Motor Asíncrono')).toBeVisible();
    });

    test('Should verify Control Plane and Billing API logic is accessible by Operations', async ({ page }) => {
        await page.goto('/plataforma-devops/billing');
        await expect(page.locator('text=Enterprise Core Base')).toBeVisible(); // or matching SaaS tier
    });

    test('Should resolve User identity properly without DEV bypass', async ({ request }) => {
        const response = await request.get('/api/user/me');
        expect(response.ok()).toBeTruthy();
        
        const data = await response.json();
        expect(data.id).toBeDefined();
        // Since we removed NODE_ENV dev bypass, a 200 guarantees Auth context is natively preserved by Edge.
    });

});
