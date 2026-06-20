import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainFederatedIncident,
    OperationalRiskSeverity
} from './contracts';
import { GovernanceAuditService } from './governance-audit.service';

/**
 * Federated Incidents Service (V4.1D)
 * Manages coordination of multi-tenant incident cases.
 */

export async function getCrossTenantIncidents(groupId: string): Promise<BrainFederatedIncident[]> {
    const { data, error } = await lyntraSupabase
        .from('brain_federated_incident_cases')
        .select('*')
        .eq('group_id', groupId)
        .not('status', 'eq', 'closed')
        .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as BrainFederatedIncident[];
}

export async function createFederatedIncidentCase(params: {
    groupId: string;
    title: string;
    description: string;
    affectedCompanies: string[];
    affectedDomains: string[];
    severity: OperationalRiskSeverity;
}): Promise<BrainFederatedIncident | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_federated_incident_cases')
        .insert([{
            group_id: params.groupId,
            title: params.title,
            description: params.description,
            affected_companies: params.affectedCompanies,
            affected_domains: params.affectedDomains,
            severity: params.severity,
            status: 'open'
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error creating federated incident:', error);
        return null;
    }

    if (data) {
        await GovernanceAuditService.recordEvent({
            actor_id: 'system', // or get from context if available
            actor_roles: [],
            action: 'INCIDENT_ASSIGN',
            category: 'COMMAND',
            target_type: 'INCIDENT_CASE',
            target_id: data.id,
            scope_id: params.groupId,
            result: 'SUCCESS',
            message: `Incidente federado creado: ${params.title}`,
            severity: params.severity === 'critical' ? 'CRITICAL' : 'WARNING'
        });
    }

    return data as BrainFederatedIncident;
}

export async function updateFederatedIncidentStatus(
    incidentId: string,
    status: 'mitigating' | 'resolved' | 'closed'
): Promise<boolean> {
    const { error } = await lyntraSupabase
        .from('brain_federated_incident_cases')
        .update({ status, updated_at: new (globalThis as any).Date().toISOString() })
        .eq('id', incidentId);

    if (!error) {
        await GovernanceAuditService.recordEvent({
            actor_id: 'system',
            actor_roles: [],
            action: 'INCIDENT_STATE_CHANGED',
            category: 'COMMAND',
            target_type: 'INCIDENT_CASE',
            target_id: incidentId,
            scope_id: 'global',
            result: 'SUCCESS',
            message: `Incidente escalado a estado: ${status}`,
            severity: status === 'mitigating' ? 'WARNING' : 'INFO'
        });
    }

    return !error;
}



