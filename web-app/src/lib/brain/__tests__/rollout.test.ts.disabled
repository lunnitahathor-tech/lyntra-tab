import { describe, it, expect, beforeAll } from 'vitest';
import { proposePolicyVersion } from '../policy-registry';
import { PolicyDeploymentService } from '../policy-deployment.service';
import { resolveEffectivePolicies } from '../policy-engine';
import { BrainPolicyDocument } from '../contracts';

describe('Policy Rollout & Rollback Lifecycle', () => {
    const testPolicyKey = `test-vitest-rollout-${Date.now()}`;
    let versionId: string;
    let deploymentId: string;
    const companyA = `company-vc-a-${Date.now()}`;
    const companyB = `company-vc-b-${Date.now()}`;
    const actorId = crypto.randomUUID();

    const testDoc: BrainPolicyDocument = {
        policy_key: testPolicyKey,
        label: 'Vitest Rollout Policy',
        description: 'Policy for vitest verification',
        type: 'visibility_policy',
        priority: 100,
        scope: { type: 'company', target_ids: ['global'] },
        target_selector: { domain: 'treasury' },
        conditions: { operator: 'AND', rules: [] },
        effects: [{ action: 'mark_degraded', params: { reason: 'vitest_test' } }]
    };

    beforeAll(async () => {
        // 1. Propose
        versionId = await proposePolicyVersion({} as any, {
            policyKey: testPolicyKey,
            label: 'Vitest Rollout',
            type: 'visibility_policy',
            document: testDoc,
            changeSummary: 'Vitest integration test',
            createdBy: actorId
        });
        expect(versionId).toBeDefined();
    });

    it('should handle scoped rollout and isolation', async () => {
        // 2. Pilot in Company A
        deploymentId = await PolicyDeploymentService.createDeployment({
            versionId,
            scopeType: 'company',
            scopeId: companyA,
            initialStatus: 'pilot',
            deployedBy: actorId
        }) as string;

        expect(deploymentId).toBeDefined();

        // 3. Resolve and Verify
        const resA = await resolveEffectivePolicies({ companyId: companyA, domain: 'treasury' }, { includePilot: true });
        const resB = await resolveEffectivePolicies({ companyId: companyB, domain: 'treasury' }, { includePilot: true });

        const hasA = Array.from(resA).some((p: any) => p.policy_key === testPolicyKey);
        const hasB = Array.from(resB).some((p: any) => p.policy_key === testPolicyKey);

        expect(hasA).toBe(true);
        expect(hasB).toBe(false);
    });

    it('should execute full lifecycle and rollback', async () => {
        // 4. Activate
        const transition = await PolicyDeploymentService.updateStatus({
            deploymentId,
            newStatus: 'active',
            actorId
        });
        expect(transition.success).toBe(true);

        // 5. Rollback
        const rollbackResult = await PolicyDeploymentService.executeRollback({
            deploymentId,
            reason: 'Vitest detected anomaly',
            actorId
        });
        expect(rollbackResult).toBe(true);

        // 6. Verify Deactivation
        const resFinal = await resolveEffectivePolicies({ companyId: companyA, domain: 'treasury' });
        const isStillActive = Array.from(resFinal).some((p: any) => p.policy_key === testPolicyKey);
        expect(isStillActive).toBe(false);
    });
});
