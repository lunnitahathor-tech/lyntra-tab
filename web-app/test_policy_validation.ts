import { PolicyValidationService } from './src/lib/brain/policy-validation.service';
import { BrainPolicyDocument } from './src/lib/brain/contracts';

async function testPipeline() {
    console.log("--- TEST: Policy Validation Pipeline ---");

    const mockContext = {
        company_id: 'test-company-123',
        user_id: 'test-user-admin',
        mode: 'approval' as any
    };

    // Case 1: Broken Policy (Missing Effects, Invalid Priority)
    const brokenDoc: any = {
        policy_key: 'test_broken',
        label: 'Broken Policy',
        description: 'Testing failure',
        type: 'ai_policy',
        priority: 150, // Invalid > 100
        scope: { type: 'company', target_ids: [] },
        conditions: { operator: 'AND', rules: [] },
        effects: [] // Invalid: min(1)
    };

    console.log("\n1. Validating BROKEN policy...");
    const res1 = await PolicyValidationService.validateFull(brokenDoc, mockContext);
    console.log("IsValid:", res1.is_valid);
    console.log("Readiness:", res1.readiness);
    console.log("Errors count:", res1.errors.length);
    res1.errors.forEach(e => console.log(` - [${e.stage}] ${e.field}: ${e.message}`));

    // Case 2: Semantic Warning (Guardrail with low priority)
    const warningDoc: any = {
        policy_key: 'test_warning',
        label: 'Warning Policy',
        description: 'Testing warnings',
        type: 'governance_guardrail',
        priority: 50, // Warning < 90
        scope: { type: 'company', target_ids: ['test-company-123'] },
        target_selector: {},
        conditions: { operator: 'AND', rules: [] },
        effects: [{ action: 'mark_degraded', params: {} }]
    };

    console.log("\n2. Validating WARNING policy (Guardrail low priority)...");
    const res2 = await PolicyValidationService.validateFull(warningDoc, mockContext);
    console.log("IsValid:", res2.is_valid);
    console.log("Readiness:", res2.readiness);
    console.log("Warnings count:", res2.errors.filter(e => e.severity === 'warning').length);

    // Case 3: Valid Policy
    const validDoc: BrainPolicyDocument = {
        policy_key: 'test_valid',
        label: 'Valid Policy',
        description: 'Testing success',
        type: 'visibility_policy',
        priority: 70,
        scope: { type: 'company', target_ids: ['all'] },
        target_selector: { domain: 'treasury' },
        conditions: { 
            operator: 'AND', 
            rules: [{ field: 'amount', op: 'gt', value: 1000 }] 
        },
        effects: [{ action: 'set_visibility', params: { level: 'aggregated' } }]
    };

    console.log("\n3. Validating VALID policy...");
    const res3 = await PolicyValidationService.validateFull(validDoc, mockContext);
    console.log("IsValid:", res3.is_valid);
    console.log("Readiness:", res3.readiness);
    console.log("Preview count:", res3.effect_preview.length);
}

testPipeline().catch(console.error);
