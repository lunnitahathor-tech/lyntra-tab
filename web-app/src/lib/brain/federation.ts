import { lyntraSupabase } from '@/lib/supabase';
import {
    FederatedCompanyHealth,
    OperationalRiskSeverity
} from './contracts';

/**
 * Federated Monitoring Service (V4.1B)
 * Core logic for aggregated cross-tenant signals.
 */

export async function getFederatedHealthMatrix(groupId: string): Promise<FederatedCompanyHealth[]> {
    // 1. Get scopes (tenants) for this group
    const { data: scopes, error: scopeError } = await lyntraSupabase
        .from('brain_federated_scopes')
        .select('*')
        .eq('group_id', groupId)
        .eq('type', 'company');

    if (scopeError || !scopes) return [];

    const results: FederatedCompanyHealth[] = [];

    for (const scope of scopes) {
        const companyId = scope.company_ids?.[0];
        if (!companyId) continue;

        // 2. Fetch critical signals for this specific tenant
        // A. Active Orchestration Cases (Critical/High)
        const { count: criticalOrchestrations } = await lyntraSupabase
            .from('brain_orchestration_cases')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', companyId)
            .in('severity', ['high', 'critical'])
            .not('status', 'eq', 'closed');

        // B. Active Alerts
        const { count: activeAlerts } = await lyntraSupabase
            .from('bank_alerts')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', companyId)
            .eq('status', 'open');

        // 3. Heuristic Health Scoring
        // Base 100, -15 per critical orchestration, -3 per active alert
        const orcPenalty = (criticalOrchestrations || 0) * 15;
        const alertPenalty = (activeAlerts || 0) * 3;
        const healthScore = (globalThis as any).Math.max(0, 100 - orcPenalty - alertPenalty);

        results.push({
            company_id: companyId,
            company_label: scope.label,
            overall_health: healthScore,
            risk_level: healthScore < 70 ? 'critical' : healthScore < 90 ? 'high' : 'low',
            active_incidents: (criticalOrchestrations || 0) + (activeAlerts || 0),
            last_signal: new (globalThis as any).Date().toISOString()
        });
    }

    return results;
}




