import { SupabaseClient } from '@supabase/supabase-js';

export interface PolicyGateContext {
    supabase: SupabaseClient;
    tenantId: string;
    userId?: string;
}

export interface PolicyGateInput {
    module: string;
    action: string;
    payload?: any;
}

export interface PolicyGateResult {
    allowed: boolean;
    blockingPolicies: Array<{ id: string; name: string; reason: string }>;
    warnings: Array<{ id: string; name: string; message: string }>;
}

/**
 * evaluatePolicyGate
 * Evaluates operational policies stored in the Tenant's database.
 */
export async function evaluatePolicyGate(
    ctx: PolicyGateContext,
    input: PolicyGateInput
): Promise<PolicyGateResult> {
    const { supabase, tenantId } = ctx;

    // 1. Fetch active policy versions for this tenant
    // We look for active versions in brain_policy_versions joined with brain_policy_registry
    const { data: activePolicies, error } = await supabase
        .from('brain_policy_versions')
        .select(`
            id,
            policy_id,
            content,
            registry:brain_policy_registry!inner(id, name, module_id)
        `)
        .eq('status', 'active')
        .eq('registry.module_id', input.module);

    if (error) {
        console.error('[PolicyGate] Failed to fetch active policies:', error);
        // Default to safe mode (allow if policy engine fails?) or strict mode?
        // For Treasury, we usually prefer strict mode, but for now we'll allow with warning.
        return { allowed: true, blockingPolicies: [], warnings: [{ id: 'system', name: 'Internal Error', message: 'Could not verify policies' }] };
    }

    const result: PolicyGateResult = {
        allowed: true,
        blockingPolicies: [],
        warnings: []
    };

    // 2. Simple Rule Matching (Logic can be expanded)
    for (const p of activePolicies || []) {
        const content = p.content as any;
        const rules = content?.rules || [];

        for (const rule of rules) {
            // Check if rule applies to this action
            if (rule.action === input.action || rule.action === '*') {
                const conditionMet = evaluateCondition(rule.condition, input.payload);
                
                if (conditionMet) {
                    if (rule.effect === 'block') {
                        result.allowed = false;
                        result.blockingPolicies.push({
                            id: p.id,
                            name: (p as any).registry.name,
                            reason: rule.message || 'Blocked by governance policy'
                        });
                    } else if (rule.effect === 'warn') {
                        result.warnings.push({
                            id: p.id,
                            name: (p as any).registry.name,
                            message: rule.message || 'Warning from governance policy'
                        });
                    }
                }
            }
        }
    }

    return result;
}

/**
 * Basic condition evaluator for policy rules.
 */
function evaluateCondition(condition: any, payload: any): boolean {
    if (!condition) return true; // No condition means always applies if action matches
    
    // Example condition logic: { field: 'amount', op: 'gt', value: 1000 }
    const { field, op, value } = condition;
    const payloadValue = payload?.[field];

    switch (op) {
        case 'gt': return payloadValue > value;
        case 'lt': return payloadValue < value;
        case 'eq': return payloadValue === value;
        case 'contains': return Array.isArray(payloadValue) && payloadValue.includes(value);
        case 'exists': return payloadValue !== undefined && payloadValue !== null;
        default: return false;
    }
}
