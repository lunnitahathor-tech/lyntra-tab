import { lyntraSupabase } from '@/lib/supabase';
import { 
    HumanReviewRequest, 
    HumanReviewStatus, 
    AiResponseEnvelope 
} from '../contracts';

/**
 * Human-in-the-Loop (HITL) Service
 * Manages the lifecycle of AI recommendations that require human validation.
 */
export const HumanReviewService = {
    /**
     * Submits a response for human review.
     */
    async enqueueForReview(request: Partial<HumanReviewRequest>) {
        const { data, error } = await lyntraSupabase
            .from('brain_human_review_queue')
            .insert({
                company_id: request.company_id,
                ai_run_id: request.ai_run_id,
                status: 'PENDING',
                priority: request.priority || 'normal',
                assigned_role_id: request.assigned_role_id,
                assigned_user_id: request.assigned_user_id,
                request_payload: request.request_payload
            })
            .select()
            .single();

        if (error) throw error;
        return data as HumanReviewRequest;
    },

    /**
     * Records a decision on a pending review.
     */
    async submitDecision(
        reviewId: string, 
        userId: string, 
        decision: HumanReviewStatus, 
        notes?: string,
        override?: any
    ) {
        const { data, error } = await lyntraSupabase
            .from('brain_human_review_queue')
            .update({
                status: decision,
                decided_by: userId,
                decided_at: new Date().toISOString(),
                decision_payload: {
                    decision,
                    correction_notes: notes,
                    result_override: override
                }
            })
            .eq('id', reviewId)
            .select()
            .single();

        if (error) throw error;

        // If approved/corrected, we might want to propagate this back to the AI Run or Thread
        // This would be handled by an orchestrator or a hook
        
        return data as HumanReviewRequest;
    },

    /**
     * Gets pending reviews for a user/role.
     */
    async getPendingReviews(companyId: string, userId?: string, roleId?: string) {
        let query = lyntraSupabase
            .from('brain_human_review_queue')
            .select('*')
            .eq('company_id', companyId)
            .eq('status', 'PENDING');

        if (userId) query = query.eq('assigned_user_id', userId);
        if (roleId) query = query.eq('assigned_role_id', roleId);

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw error;
        return data as HumanReviewRequest[];
    }
};
