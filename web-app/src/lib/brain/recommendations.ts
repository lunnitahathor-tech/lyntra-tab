import { lyntraSupabase } from '@/lib/supabase';
import {
    OperationalRecommendation,
    BrainImpactAssessment,
    LyntraModule
} from './contracts';
import { DecisionService } from './services/decision.service';

/**
 * Recommendation Engine (V5.2)
 * Generates prescriptive actions from impact assessments using multi-signal scoring.
 */

export async function generateRecommendations(assessment: BrainImpactAssessment): Promise<OperationalRecommendation[]> {
    const { company_id, id: assessmentId } = assessment;

    // 1. Get prescriptive suggestions from Decision Service
    const suggestions = await DecisionService.recommendActions(assessment);

    // 2. Map and prepare for persistence
    const recommendations = suggestions.map(s => ({
        ...s,
        assessment_id: assessmentId,
        updated_at: new Date().toISOString()
    }));

    if (recommendations.length === 0) return [];

    // 3. Save recommendations
    const { data, error } = await lyntraSupabase
        .from('brain_operational_recommendations')
        .insert(recommendations)
        .select();

    if (error) {
        console.error('[RecommendationEngine] Insert error:', error);
        throw error;
    }
    
    return data as OperationalRecommendation[];
}

/**
 * Retrieves recommendations for a company
 */
export async function getPendingRecommendations(companyId: string) {
    const { data, error } = await lyntraSupabase
        .from('brain_operational_recommendations')
        .select('*')
        .eq('company_id', companyId)
        .eq('status', 'pending')
        .order('priority', { ascending: false });

    if (error) throw error;
    return data as OperationalRecommendation[];
}



