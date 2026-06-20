import { lyntraSupabase } from '@/lib/supabase';
import { StrategicPriorityScore, StrategicReadinessGate } from '../../contracts';

/**
 * Initiative Assessment Service
 * Manages the lifecycle and readiness of V5+ strategic initiatives.
 */
export const InitiativeAssessmentService = {
  async getReadiness(initiativeId: string): Promise<StrategicReadinessGate | null> {
    const { data, error } = await lyntraSupabase
      .from('strategic_execution_gates')
      .select('*')
      .eq('initiative_id', initiativeId)
      .single();
    
    if (error) return null;
    return data as unknown as StrategicReadinessGate;
  },

  async updatePriorityScore(score: StrategicPriorityScore) {
    const { error } = await lyntraSupabase
      .from('strategic_initiatives')
      .update({
        readiness_score: score.final_score,
        status: score.status === 'bet' ? 'active' : 'preparing'
      })
      .eq('id', score.initiative_id);
      
    if (error) throw error;
  }
};
