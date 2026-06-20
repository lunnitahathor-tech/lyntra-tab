import { lyntraSupabase } from '@/lib/supabase';
import { BrainRecommendationFeedback, BrainLearningSignal } from './contracts';

/**
 * Learning Loop Service (V3.5D)
 * Manages feedback and learning signals from operational activity.
 */

export async function recordRecommendationFeedback(params: {
    companyId: string;
    feedbackType: 'helpful' | 'not_helpful' | 'irrelevant' | 'inaccurate';
    score: number;
    userId: string;
    recommendationId?: string;
    aiRunId?: string;
    copilotKey?: string;
    notes?: string;
}): Promise<BrainRecommendationFeedback | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_recommendation_feedback')
        .insert([{
            company_id: params.companyId,
            feedback_type: params.feedbackType,
            feedback_score: params.score,
            created_by: params.userId,
            recommendation_id: params.recommendationId,
            ai_run_id: params.aiRunId,
            copilot_key: params.copilotKey,
            feedback_notes: params.notes
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error recording feedback:', error);
        return null;
    }

    return data as BrainRecommendationFeedback;
}

export async function getLearningSignals(
    companyId: string,
    domain?: string
): Promise<BrainLearningSignal[]> {
    let query = lyntraSupabase
        .from('brain_learning_signals')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });

    if (domain) {
        query = query.eq('domain', domain);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data as BrainLearningSignal[];
}



