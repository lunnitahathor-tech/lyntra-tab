import { getTenantClient } from '@/lib/supabase-tenant';
import type { TenantContext } from '@/lib/tenant';

import {
    BrainGovernancePolicy,
    LyntraModule
} from './contracts';

/**
 * Enterprise Governance Service (V4.0C)
 * Manages and enforces operational policies.
 */

import { getEffectivePolicies } from './policy-registry';

/**
 * Enterprise Governance Service (V4.1)
 * Manages and enforces operational policies using the declarative registry.
 */

export async function getActivePolicies(
    tenant: TenantContext,
    companyId: string,
    domain?: LyntraModule | 'global',
    groupId?: string
): Promise<BrainGovernancePolicy[]> {
    // 1. Fetch effective documents from the new V4.2 Registry
    const documents = await getEffectivePolicies(tenant, { companyId, groupId });


    // 2. Adapt V4.2 documents to V4.0 flattened BrainGovernancePolicy interface
    const adapted: BrainGovernancePolicy[] = documents
        .filter(doc => !domain || domain === 'global' || doc.target_selector?.domain === domain)
        .map(doc => ({
            id: doc.policy_key, // Using policy_key as ID for legacy compatibility
            company_id: companyId,
            policy_key: doc.policy_key,
            domain: (doc.target_selector?.domain as any) || 'global',
            title: doc.label || 'Policy',
            description: doc.description || '',
            trigger_conditions: doc.conditions || {},
            effect_type: (doc.effects?.[0]?.action as any) || 'mark_degraded',
            effect_payload: doc.effects?.[0]?.params || {},
            priority: doc.priority || 50,
            is_active: true,
            created_by: 'system',
            created_at: new (globalThis as any).Date().toISOString()
        }));

    return adapted.sort((a, b) => b.priority - a.priority);
}



export async function evaluatePolicies(
    tenant: TenantContext,
    companyId: string,
    context: { domain: LyntraModule | 'global', severity: string, [key: string]: any }
): Promise<BrainGovernancePolicy[]> {
    const policies = await getActivePolicies(tenant, companyId, context.domain);


    // Basic heuristic evaluation for V4.0C
    // Match by domain and simple severity threshold if specified in trigger_conditions
    return (((globalThis as any).Array.from(policies || []) as any)).filter((policy: any) => {
        const triggers = policy.trigger_conditions as any;
        if (triggers?.min_severity) {
            const severities = (globalThis as any).Array.from(['low', 'medium', 'high', 'critical']);
            const thresholdIdx = severities.indexOf(triggers.min_severity);
            const currentIdx = severities.indexOf(context.severity);
            if (currentIdx < thresholdIdx) return false;
        }
        return true;
    });
}

export async function recordPolicyRun(
    tenant: TenantContext,
    params: {
        policyId: string;
        companyId: string;
        context: any;
        effectApplied: any;
    }
): Promise<boolean> {
    const supabase = getTenantClient(tenant);
    const { error } = await supabase

        .from('brain_governance_policy_runs')
        .insert([{
            policy_id: params.policyId,
            company_id: params.companyId,
            trigger_context: params.context,
            effect_applied: params.effectApplied
        }]);

    if (error) {
        (globalThis as any).console.error('Error recording policy run:', error);
    }

    return !error;
}



