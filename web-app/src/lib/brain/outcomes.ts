import { lyntraSupabase } from '@/lib/supabase';
import { BrainResolutionOutcome, ResolutionOutcome } from './contracts';

/**
 * Resolution Outcomes Service (V3.5B)
 * Records the clinical success of resolutions.
 */

export async function recordResolutionOutcome(params: {
    companyId: string;
    caseType: string;
    entityType: string;
    entityId: string;
    outcome: ResolutionOutcome;
    userId: string;
    playbookId?: string;
    playbookRunId?: string;
    timeToResolution?: number;
    escalated?: boolean;
    notes?: string;
}): Promise<BrainResolutionOutcome | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_resolution_outcomes')
        .insert([{
            company_id: params.companyId,
            case_type: params.caseType,
            entity_type: params.entityType,
            entity_id: params.entityId,
            outcome: params.outcome,
            created_by: params.userId,
            playbook_id: params.playbookId,
            playbook_run_id: params.playbookRunId,
            time_to_resolution: params.timeToResolution,
            escalated: params.escalated || false,
            resolution_notes: params.notes
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error recording outcome:', error);
        return null;
    }

    return data as BrainResolutionOutcome;
}

export async function getOutcomeStats(
    companyId: string,
    caseType?: string
): Promise<any> {
    let query = lyntraSupabase
        .from('brain_resolution_outcomes')
        .select('outcome, escalated')
        .eq('company_id', companyId);

    if (caseType) {
        query = query.eq('case_type', caseType);
    }

    const { data, error } = await query;
    if (error || !data) return null;

    const stats = {
        total: ((data as any) as any[]).length,
        resolved: ((data as any) as any[]).filter(d => d.outcome === 'resolved').length,
        escalated: ((data as any) as any[]).filter(d => d.escalated).length,
        blocked: ((data as any) as any[]).filter(d => d.outcome === 'blocked').length
    };

    return stats;
}



