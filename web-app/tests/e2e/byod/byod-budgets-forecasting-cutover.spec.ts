import { test, expect } from '@playwright/test';

/**
 * LYNTRA OS — BYOD Budgets & Forecasting Cutover E2E Tests
 */

test.describe('BYOD Budgets & Forecasting Cutover', () => {

    test('GET /api/treasury/forecast should fail without tenant context', async ({ request }) => {
        const response = await request.get('/api/treasury/forecast');
        
        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error).toBe('tenant_required');
    });

    test('Budgets should be recorded in tenant DB and not in master', async ({ request }) => {
        // 1. Trigger budget plan creation with valid tenant header
        // 2. Check Tenant DB for eth_budget_plans entries
        // 3. Check Master DB (should be empty for business budget data)
    });

    test('Forecasting proyections should use tenant DB', async ({ request }) => {
        // 1. Trigger forecast projection with valid tenant header
        // 2. Verify it reads from tenant's cf_forecast_lines
    });
});
