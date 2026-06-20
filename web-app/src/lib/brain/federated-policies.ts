import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainFederatedPolicy,
    LyntraModule
} from './contracts';

/**
 * Federated Policies Service (V4.1C)
 * Manages policy inheritance and overrides across the group hierarchy.
 */

export async function getEffectiveFederatedPolicies(
    companyId: string,
    groupId: string
): Promise<any[]> {
    // 1. Fetch group policies
    const { data: groupPolicies, error: gpError } = await lyntraSupabase
        .from('brain_federated_policies')
        .select('*')
        .eq('group_id', groupId);

    if (gpError || !groupPolicies) return [];

    // 2. Fetch company overrides
    const { data: overrides, error: oError } = await lyntraSupabase
        .from('brain_federated_policy_overrides')
        .select('*')
        .eq('company_id', companyId);

    // 3. Merge policies with overrides
    return (groupPolicies as any[]).map(policy => {
        const override = (overrides as any[])?.find(o => o.policy_id === policy.id);
        return {
            ...policy,
            effective_payload: override ? { ...policy.base_payload, ...override.override_payload } : policy.base_payload,
            is_overridden: !!override,
            override_reason: override?.reasoning
        };
    });
}

export async function applyFederatedPolicyOverride(params: {
    policyId: string;
    companyId: string;
    payload: any;
    reasoning: string;
    userId: string;
}): Promise<boolean> {
    const { error } = await lyntraSupabase
        .from('brain_federated_policy_overrides')
        .upsert([{
            policy_id: params.policyId,
            company_id: params.companyId,
            override_payload: params.payload,
            reasoning: params.reasoning,
            approved_by: params.userId
        }], { onConflict: 'policy_id,company_id' });

    if (error) {
        (globalThis as any).console.error('Error applying policy override:', error);
    }

    return !error;
}



