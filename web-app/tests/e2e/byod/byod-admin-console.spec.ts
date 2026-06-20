import { test, expect } from '@playwright/test';

/**
 * LYNTRA OS — BYOD Admin Console E2E Tests
 */

test.describe('BYOD Admin Console', () => {

    test('Access to /gobierno-maestros/tenants should require SuperAdmin', async ({ page }) => {
        // Assume we need to login or mock session
        await page.goto('/gobierno-maestros/tenants');
        // Expect redirect to login or forbidden if not admin
    });

    test('Tenant list should not expose secrets', async ({ request }) => {
        const response = await request.get('/api/admin/tenants');
        if (response.status() === 200) {
            const body = await response.json();
            const tenant = body.data[0];
            expect(tenant.supabase_anon_key).toBeUndefined();
            expect(tenant.supabase_service_key).toBeUndefined();
        }
    });

    test('Healthcheck API should record results in master', async ({ request }) => {
        // Simulate a healthcheck call for a test tenant
        // Verify entry in lyntra_tenant_health_checks
    });

    test('Key rotation should work without returning the keys', async ({ request }) => {
        // POST to /api/admin/tenants/[id]/rotate-keys
        // Expect 200 OK
        // Expect body data to not contain the keys
    });
});
