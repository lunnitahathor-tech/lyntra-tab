import { lyntraSupabase } from '@/lib/supabase';
import { OutcomeEvidenceLink } from './contracts';

/**
 * Outcome Linking Service (V3.8)
 * Connects AI recommendations with actual operational events.
 */

export async function linkRecommendationToOutcome(params: {
    signalId: string;
    recommendationId?: string;
    playbookRunId?: string;
    outcomeType: 'accepted' | 'rejected' | 'dismissed' | 'resolved';
    impactValue: number;
    evidenceRef: string;
}): Promise<OutcomeEvidenceLink | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_outcome_evidence_links')
        .insert([{
            signal_id: params.signalId,
            recommendation_id: params.recommendationId,
            playbook_run_id: params.playbookRunId,
            outcome_type: params.outcomeType,
            impact_value: params.impactValue,
            evidence_ref: params.evidenceRef
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error linking outcome:', error);
        return null;
    }

    // Also update the learning signal as processed
    await lyntraSupabase
        .from('brain_learning_signals')
        .update({ processed_at: new Date().toISOString() })
        .eq('id', params.signalId);

    return data as OutcomeEvidenceLink;
}

export async function aggregateRoiMetrics(companyId: string, copilotKey: string, period: string) {
    // 1. Fetch all outcome links for the period
    const { data: links } = await lyntraSupabase
        .from('brain_outcome_evidence_links')
        .select('*, signal:brain_learning_signals(company_id, copilot_key)')
        .eq('signal.company_id', companyId)
        .eq('signal.copilot_key', copilotKey);

    // 2. Fetch costs for the period
    const { data: runs } = await lyntraSupabase
        .from('brain_ai_runs')
        .select('cost_estimated')
        .eq('company_id', companyId)
        .eq('copilot_key', copilotKey);

    const totalCost = (runs || []).reduce((acc, r) => acc + (Number(r.cost_estimated) || 0), 0);
    const totalImpact = (links || []).reduce((acc, l) => acc + (Number(l.impact_value) || 0), 0);
    
    // 3. Upsert ROI record
    const { data: roi } = await lyntraSupabase
        .from('brain_roi_metrics')
        .upsert({
            company_id: companyId,
            period: period,
            copilot_key: copilotKey,
            actual_roi: totalImpact - totalCost,
            estimated_savings: totalImpact,
            ai_investment: totalCost,
            efficiency_gain_pct: totalImpact > 0 ? ((totalImpact - totalCost) / totalImpact) * 100 : 0,
            is_confirmed: false
        })
        .select()
        .single();

    return roi;
}



