import { lyntraSupabase } from '@/lib/supabase';
import { BrainDecisionRecord } from './contracts';

/**
 * Decision Records Service (V3.4D)
 * Manages the auditing of human decisions during playbook resolution.
 */

export async function recordPlaybookDecision(params: {
    companyId: string;
    runId?: string;
    stepRunId?: string;
    actorId: string;
    decision: string;
    reason: string;
    evidenceSummary: string;
    impactMitigatedScore?: number;
    metadata?: any;
}): Promise<BrainDecisionRecord | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_decision_records')
        .insert([{
            company_id: params.companyId,
            run_id: params.runId,
            step_run_id: params.stepRunId,
            actor_id: params.actorId,
            decision: params.decision,
            reason: params.reason,
            evidence_summary: params.evidenceSummary,
            impact_mitigated_score: params.impactMitigatedScore,
            metadata: params.metadata || {}
        }])
        .select()
        .single();

    if (error) {
        console.error('Error recording decision:', error);
        return null;
    }

    return data as BrainDecisionRecord;
}

export async function getDecisionHistory(companyId: string, runId?: string): Promise<BrainDecisionRecord[]> {
    let query = lyntraSupabase
        .from('brain_decision_records')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

    if (runId) {
        query = query.eq('run_id', runId);
    }

    const { data, error } = await query;

    if (error || !data) {
        return [];
    }

    return data as BrainDecisionRecord[];
}



