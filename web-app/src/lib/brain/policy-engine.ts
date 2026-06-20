import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainPolicyDocument,
    BrainPolicyVersion,
    OperationalRiskSeverity,
    EventSeverity
} from './contracts';

/**
 * Policy Engine (V4.2C)
 * Resolves and evaluates declarative policies for a given context.
 */

export interface EvaluationContext {
    companyId: string;
    domain?: string;
    severity?: OperationalRiskSeverity | EventSeverity;
    entityType?: string;
    entityId?: string;
    metadata?: { [key: string]: any };
}

/**
 * Resolves the effective policies for a given context.
 * It fetches active deployments for the scope and filters by target selector.
 */
export async function resolveEffectivePolicies(
    context: EvaluationContext, 
    options?: { includeSandbox?: boolean, includePilot?: boolean }
): Promise<BrainPolicyDocument[]> {
    // 1. Define relevant deployment statuses
    const statusFilter = ['active'];
    if (options?.includeSandbox) statusFilter.push('simulated');
    if (options?.includePilot) statusFilter.push('pilot', 'rolling_out');
    
    // 2. Fetch deployments matching the scope or 'global'
    // We prioritize specific company scope, then fall back to global
    const scopes = [`company:${context.companyId}`, 'global'];
    
    const { data: deployments, error } = await lyntraSupabase
        .from('brain_policy_deployments')
        .select(`
            id,
            deployment_scope,
            deployment_status,
            version:brain_policy_versions (
                policy_document,
                status
            )
        `)
        .in('deployment_status', statusFilter)
        .in('deployment_scope', scopes)
        .order('created_at', { ascending: false });

    if (error || !deployments) {
        console.error('[PolicyEngine] Error resolving policies:', error);
        return [];
    }

    // 3. Extract documents, ensuring we take only the latest per policy_key if there are overrides
    const uniqueDocuments = new Map<string, BrainPolicyDocument>();
    
    (deployments as any[]).forEach((d: any) => {
        const doc = d.version?.policy_document as BrainPolicyDocument;
        if (doc && !uniqueDocuments.has(doc.policy_key)) {
            uniqueDocuments.set(doc.policy_key, doc);
        }
    });

    const documents = Array.from(uniqueDocuments.values());

    // 2. Filter by target_selector
    return documents.filter(doc => {
        if (doc.target_selector.domain && doc.target_selector.domain !== context.domain) return false;

        if (doc.target_selector.severity_min && context.severity) {
            const severities = ['low', 'medium', 'high', 'critical'];
            const minIdx = severities.indexOf(doc.target_selector.severity_min);
            const currentIdx = severities.indexOf(context.severity as string);
            if (currentIdx < minIdx) return false;
        }

        return true;
    });
}

/**
 * Evaluates a single policy document against a context.
 */
export function evaluatePolicyConditions(doc: BrainPolicyDocument, context: EvaluationContext): boolean {
    const { operator, rules } = doc.conditions;

    const results = (rules as any[]).map((rule: any) => {
        const value = context.metadata?.[rule.field] || (context as any)[rule.field];

        switch (rule.op) {
            case 'eq': return value === rule.value;
            case 'neq': return value !== rule.value;
            case 'gt': return value > rule.value;
            case 'gte': return value >= rule.value;
            case 'lt': return value < rule.value;
            case 'lte': return value <= rule.value;
            case 'in': return (rule.value || []).includes(value);
            case 'contains': return String(value || '').includes(rule.value);
            default: return false;
        }
    });

    if (operator === 'AND') {
        return results.every(r => r === true);
    } else {
        return results.some(r => r === true);
    }
}

/**
 * Executes a policy effect (Dispatch logic)
 */
export async function applyPolicyEffects(doc: BrainPolicyDocument, context: EvaluationContext): Promise<void> {
    for (const effect of (doc.effects as any[])) {
        console.log(`[PolicyEngine] Applying effect ${effect.action} for policy ${doc.policy_key}`, effect.params);
        // Implementation would route to Command Center, Orchestration, or UI notifications
    }
}



