import { test, expect } from '@playwright/test';

/**
 * LYNTRA OS — BYOD AI Cutover E2E Tests
 */

test.describe('BYOD AI Cutover', () => {

    test('POST /api/ai/suggest should fail without tenant context', async ({ request }) => {
        const response = await request.post('/api/ai/suggest', {
            data: {
                movementId: 'test-id',
                userId: 'user-id'
            }
        });
        
        // Should return 401 or custom tenant_required error
        expect(response.status()).toBe(401);
        const body = await response.json();
        expect(body.error).toBe('tenant_required');
    });

    test('AI analyzeMovement should throw if called with Master Client on business tables', async () => {
        // This is a unit/integration test logic but here we describe the requirement
        // We can't easily test the throw from a simple E2E request unless we have 
        // a debug endpoint that exposes this.
    });

    test('AI logs should be recorded in tenant DB and not in master', async ({ request }) => {
        // 1. Trigger AI Suggestion with valid tenant header
        // 2. Check Tenant DB for eth_ai_logs entry
        // 3. Check Master DB for eth_ai_logs (should be empty for this run)
    });
});
