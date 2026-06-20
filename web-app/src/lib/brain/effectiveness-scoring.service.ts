import { lyntraSupabase } from '@/lib/supabase';
import { EffectivenessScoreBreakdown } from './contracts';

/**
 * Effectiveness Scoring Service (V3.9.1)
 * Calculates multi-dimensional performance scores for Brain Copilots.
 */

export async function calculateEffectivenessScore(
    companyId: string,
    copilotKey: string
): Promise<EffectivenessScoreBreakdown> {
    // 1. Fetch outcome links
    const { data: links } = await lyntraSupabase
        .from('brain_outcome_evidence_links')
        .select('outcome_type, impact_value')
        .eq('signal_id', (
            lyntraSupabase.from('brain_learning_signals')
                .select('id')
                .eq('company_id', companyId)
                .eq('copilot_key', copilotKey)
        ));

    const total = links?.length || 0;
    if (total === 0) {
        return {
            acceptance_rate: 0,
            useful_rate: 0,
            dismissed_rate: 0,
            reverted_rate: 0,
            contribution_score: 0,
            quality_signals: []
        };
    }

    const accepted = links?.filter(l => l.outcome_type === 'accepted').length || 0;
    const resolved = links?.filter(l => l.outcome_type === 'resolved').length || 0;
    const dismissed = links?.filter(l => l.outcome_type === 'dismissed').length || 0;
    const rejected = links?.filter(l => l.outcome_type === 'rejected').length || 0;

    return {
        acceptance_rate: (accepted / total) * 100,
        useful_rate: (resolved / total) * 100,
        dismissed_rate: (dismissed / total) * 100,
        reverted_rate: (rejected / total) * 100,
        contribution_score: Math.min(100, (resolved * 10 + accepted * 5) / (total || 1) * 10),
        quality_signals: [
            { signal: 'Operational Resolution', weight: 0.6 },
            { signal: 'User Implicit Acceptance', weight: 0.4 }
        ]
    };
}



