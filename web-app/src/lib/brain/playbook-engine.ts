import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainPlaybook,
    BrainPlaybookRun,
    BrainSuggestedPlaybook,
    BrainImpactAssessment,
    OperationalContextSummary
} from './contracts';

/**
 * Playbook Engine Service (V3.4B)
 * Handles playbook suggestions based on operational signals.
 */

export async function getSuggestedPlaybooks(
    companyId: string,
    context: OperationalContextSummary,
    impact?: BrainImpactAssessment
): Promise<BrainSuggestedPlaybook[]> {
    const { data: playbooks, error } = await lyntraSupabase
        .from('brain_playbooks')
        .select('*, steps:brain_playbook_steps(*)')
        .eq('status', 'active')
        .or(`company_id.eq.${companyId},company_id.is.null`);

    if (error || !playbooks) return [];

    const suggestions: BrainSuggestedPlaybook[] = [];

    for (const playbook of (playbooks as any[])) {
        const score = scorePlaybookApplicability(context, playbook, impact);
        if (score.confidence > 0.4) {
            suggestions.push({
                playbook: playbook as BrainPlaybook,
                confidence: score.confidence,
                reasoning: score.reasoning
            });
        }
    }

    return suggestions.sort((a, b) => b.confidence - a.confidence);
}

/**
 * Heuristic scoring for playbook relevance
 */
function scorePlaybookApplicability(
    context: OperationalContextSummary,
    playbook: any,
    impact?: BrainImpactAssessment
): { confidence: number, reasoning: string } {
    let score = 0;
    const reasons: string[] = [];

    // 1. Entity Type Match
    if (playbook.applicable_entity_types && (playbook.applicable_entity_types as string[]).includes(context.entityType)) {
        score += 0.3;
        reasons.push(`Aplica específicamente a entidades de tipo ${context.entityType}.`);
    }

    // 2. Severity Match
    if (impact && playbook.severity_scope && (playbook.severity_scope as string[]).includes(impact.impact_score.severity)) {
        score += 0.3;
        reasons.push(`Diseñado para gestionar riesgos de nivel ${impact.impact_score.severity}.`);
    }

    // 3. Domain Match
    if (context.mainMetrics && context.mainMetrics.length > 0) {
        // Simple mock logic: if it's treasury and we have liquidity issues
        if (playbook.domain === 'treasury' && context.active_risks > 0) {
            score += 0.2;
            reasons.push('Detectados riesgos activos en el dominio de Tesorería.');
        }
    }

    return {
        confidence: Math.min(1, score),
        reasoning: reasons.join(' ')
    };
}

/**
 * Starts a playbook run
 */
export async function startPlaybookRun(params: {
    companyId: string;
    playbookId: string;
    entityType: string;
    entityId: string;
    workroomId?: string;
    userId: string;
    contextSnapshot: any;
}): Promise<BrainPlaybookRun | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_playbook_runs')
        .insert([{
            company_id: params.companyId,
            playbook_id: params.playbookId,
            entity_type: params.entityType,
            entity_id: params.entityId,
            workroom_id: params.workroomId,
            status: 'started',
            started_by: params.userId,
            context_snapshot: params.contextSnapshot
        }])
        .select()
        .single();

    if (error) {
        console.error('Error starting playbook run:', error);
        return null;
    }

    return data as BrainPlaybookRun;
}



