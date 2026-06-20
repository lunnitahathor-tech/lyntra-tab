import { lyntraSupabase } from '@/lib/supabase';
import { getEffectivePolicies } from './policy-registry';
import type { TenantContext } from '@/lib/tenant';

/**
 * Digital Twin Service (V4.2E)
 * Manages system snapshots for simulation and rollback.
 */

export async function createTwinSnapshot(tenant: TenantContext, params: {
    companyId: string;
    groupId?: string;
    label: string;
    createdBy: string;
}): Promise<string | null> {
    // 1. Capture current effective policies
    const policies = await getEffectivePolicies(tenant, { companyId: params.companyId, groupId: params.groupId });

    // 2. Capture basic orchestration state (active counts)
    const { count: activeOrcs } = await lyntraSupabase
        .from('brain_orchestration_cases')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', params.companyId)
        .not('status', 'eq', 'closed');

    const snapshotData = {
        effective_policies_count: policies.length,
        policies_payload: policies,
        active_orchestrations_count: activeOrcs || 0,
        captured_at: new (globalThis as any).Date().toISOString()
    };

    // 3. Store in brain_twin_snapshots (assumed to exist in DB as per V4.2 architecture)
    const { data, error } = await lyntraSupabase
        .from('brain_twin_snapshots')
        .insert([{
            company_id: params.companyId,
            label: params.label,
            snapshot_payload: snapshotData,
            created_by: params.createdBy
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error creating twin snapshot:', error);
        return null;
    }

    return data.id;
}

export async function checkPromotionReadiness(versionId: string): Promise<{ ready: boolean; blocking_factors: string[] }> {
    const factors: string[] = [];
    
    // 1. Fetch version and its status
    const { data: version } = await lyntraSupabase
        .from('brain_policy_versions')
        .select(`
            status,
            approved_by,
            document:policy_document
        `)
        .eq('id', versionId)
        .single();

    if (!version) return { ready: false, blocking_factors: ['Version not found'] };

    // 2. Readiness Logic
    if (version.status !== 'approved' && version.status !== 'validated') {
        factors.push('Policy must be in APPROVED or VALIDATED status');
    }
    if (!version.approved_by) {
        factors.push('Policy lacks official approval signature');
    }

    return {
        ready: factors.length === 0,
        blocking_factors: factors
    };
}

export async function promotePolicyToSandbox(versionId: string, promotedBy: string): Promise<boolean> {
    const { ready, blocking_factors } = await checkPromotionReadiness(versionId);
    if (!ready) return false;

    const { error } = await lyntraSupabase
        .from('brain_policy_deployments')
        .insert([{
            version_id: versionId,
            deployment_scope: 'sandbox',
            deployment_status: 'simulated',
            activated_at: new (globalThis as any).Date().toISOString()
        }]);

    if (!error) {
        const { recordGovernanceAction } = await import('@/lib/audit-log');
        await recordGovernanceAction({
            userId: promotedBy,
            actionType: 'SANDBOX_PROMOTE',
            resourceKey: versionId,
            metadata: { scope: 'sandbox' },
            severity: 'INFO'
        });
    }

    return !error;
}



