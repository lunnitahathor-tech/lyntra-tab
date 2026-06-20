import { lyntraSupabase } from '@/lib/supabase';
import { 
    TreasuryGraphContextCandidate, 
    ContextSelectionDecision 
} from './contracts';

/**
 * Treasury Context Ranking Service (V3.9)
 * Hardens context selection for complex treasury workflows using score-based ranking.
 */

export async function rankTreasuryContext(
    companyId: string,
    entityId: string,
    candidates: TreasuryGraphContextCandidate[],
    tokenLimit: number = 4000
): Promise<ContextSelectionDecision[]> {
    const decisions: ContextSelectionDecision[] = [];
    
    // 1. Sort by relevance score
    const sorted = [...candidates].sort((a, b) => b.relevance_score - a.relevance_score);

    // 2. Filter anti-noise (threshold)
    let currentTokens = 0;
    
    for (const item of sorted) {
        let decision: 'included' | 'excluded' | 'truncated' = 'included';
        let reason = 'High relevance score';

        // Noise filter
        if (item.relevance_score < 30 ) {
            decision = 'excluded';
            reason = 'Low relevance threshold';
        }

        // Freshness check (simplified)
        if (item.source === 'history' && item.relevance_score < 50) {
            decision = 'excluded';
            reason = 'Stale historical data';
        }

        // Token capping
        if (decision === 'included') {
            const estimatedTokens = item.content_summary.length / 4;
            if (currentTokens + estimatedTokens > tokenLimit) {
                decision = 'truncated';
                reason = 'Token limit exceeded';
            } else {
                currentTokens += estimatedTokens;
            }
        }

        decisions.push({
            source_id: item.node_id || item.entity_type,
            source_type: item.entity_type,
            decision,
            reason,
            priority: Math.floor(item.relevance_score / 10)
        });
    }

    return decisions;
}

export async function logContextTelemetry(runId: string, decisions: ContextSelectionDecision[]) {
    const { error } = await lyntraSupabase
        .from('brain_context_selection_telemetry')
        .insert(decisions.map(d => ({
            run_id: runId,
            source_id: d.source_id,
            source_type: d.source_type,
            decision: d.decision,
            reason: d.reason,
            priority: d.priority
        })));

    if (error) (globalThis as any).console.error('Telemetry error:', error);
}



