import { test, expect } from '@playwright/test';

/**
 * LYNTRA OS — BYOD Banking & Matching Cutover E2E Tests
 */

test.describe('BYOD Banking & Matching Cutover', () => {

    test('POST /api/banks/import/execute should fail without tenant context', async ({ request }) => {
        const response = await request.post('/api/banks/import/execute', {
            data: {
                attachment_id: 'test-id',
                account_id: 'acc-id'
            }
        });
        
        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error).toBe('tenant_required');
    });

    test('POST /api/reconciliation/run should fail without tenant context', async ({ request }) => {
        const response = await request.post('/api/reconciliation/run', {
            data: {}
        });
        
        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error).toBe('tenant_required');
    });

    test('Bank transactions should be recorded in tenant DB and not in master', async ({ request }) => {
        // 1. Mock a bank statement import with valid tenant header
        // 2. Check Tenant DB for eth_bank_transactions entries
        // 3. Check Master DB for bank_transactions (should not have new entries for this tenant)
    });

    test('Matching results should be recorded in tenant DB and not in master', async ({ request }) => {
        // 1. Trigger matching with valid tenant header
        // 2. Check Tenant DB for eth_matching_runs and eth_matching_results
        // 3. Check Master DB (should be empty for business matching results)
    });
});
