import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainFederatedVisibilityRule,
    BrainFederatedScope
} from './contracts';
import { GovernanceAuditService } from './governance-audit.service';

/**
 * Federated Visibility Service (V4.1F)
 * Governs cross-tenant drill-down and aggregated data access.
 */

export type VisibilityLevel = 'none' | 'aggregated' | 'executive' | 'operational' | 'full';

export async function checkFederatedAccess(params: {
    userId: string;
    targetCompanyId: string;
    requiredLevel: VisibilityLevel;
}): Promise<{ allowed: boolean, auditRequired: boolean }> {
    // 1. Get user role/profile (mocked for V4.1)

    const { data: rule, error } = await lyntraSupabase
        .from('brain_federated_visibility_rules')
        .select('*')
        .eq('target_company_id', params.targetCompanyId)
        .limit(1)
        .single();

    if (error || !rule) {
        return { allowed: false, auditRequired: true };
    }

    const levels = ['none', 'aggregated', 'executive', 'operational', 'full'] as any;
    const ruleIdx = levels.indexOf(rule.visibility_level as VisibilityLevel);
    const requiredIdx = levels.indexOf(params.requiredLevel);

    const allowed = ruleIdx >= requiredIdx;

    return {
        allowed,
        auditRequired: (rule as any).is_audit_required
    };
}

export async function recordVisibilityAudit(params: {
    userId: string;
    companyId: string;
    scopeId: string;
    action: string;
    justification?: string;
}): Promise<void> {
    await GovernanceAuditService.recordEvent({
        actor_id: params.userId,
        actor_roles: [], // Should be resolved
        action: 'FEDERATED_ACCESS_SENSITIVE',
        category: 'FEDERATED',
        target_type: 'COMPANY_DATA',
        target_id: params.companyId,
        scope_id: params.scopeId,
        result: 'SUCCESS',
        message: params.action,
        metadata: { justification: params.justification },
        severity: 'WARNING'
    });
}

export async function getFederatedScopes(groupId: string): Promise<BrainFederatedScope[]> {
    const { data, error } = await lyntraSupabase
        .from('brain_federated_scopes')
        .select('*')
        .eq('group_id', groupId);

    if (error || !data) return [];
    return (globalThis as any).Array.from(data) as BrainFederatedScope[];
}



