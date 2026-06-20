import { lyntraSupabase } from '@/lib/supabase';
import { CopilotQualityMetric } from '../contracts';

async function calculateEffectivenessScore(companyId: string, copilotKey: string) {
    const { data } = await lyntraSupabase
        .from('brain_copilot_quality_metrics')
        .select('metric_name, metric_value')
        .eq('company_id', companyId)
        .eq('copilot_key', copilotKey)
        .in('metric_name', ['acceptance_rate']);

    const acceptanceRate = data?.find((metric: any) => metric.metric_name === 'acceptance_rate')?.metric_value ?? 0;
    return { acceptance_rate: acceptanceRate };
}

/**
 * Quality Evaluation Service
 * Records and monitors the performance of the second generation copilots.
 */
export const QualityEvaluationService = {
    /**
     * Records a specific calibration metric point.
     */
    async recordMetric(
        companyId: string, 
        copilotKey: string, 
        metricName: string, 
        value: number, 
        dimensions: any = {}
    ) {
        const { error } = await lyntraSupabase
            .from('brain_copilot_quality_metrics')
            .insert({
                company_id: companyId,
                copilot_key: copilotKey,
                metric_name: metricName,
                metric_value: value,
                dimensions: {
                    ...dimensions,
                    timestamp: new Date().toISOString()
                }
            });

        if (error) throw error;
    },

    /**
     * Generates a quality report for a copilot.
     */
    async getQualityReport(companyId: string, copilotKey: string): Promise<CopilotQualityMetric> {
        // 1. Get base effectiveness (acceptance, useful, etc)
        const effectiveness = await calculateEffectivenessScore(companyId, copilotKey);

        // 2. Fetch calibration error from history (Overconfidence/Underconfidence)
        const { data: metrics } = await lyntraSupabase
            .from('brain_copilot_quality_metrics')
            .select('*')
            .eq('company_id', companyId)
            .eq('copilot_key', copilotKey)
            .in('metric_name', ['calibration_error', 'review_latency']);

        const calibrationError = metrics?.find(m => m.metric_name === 'calibration_error')?.metric_value || 0;
        const reviewLatency = metrics?.find(m => m.metric_name === 'review_latency')?.metric_value || 0;

        return {
            copilot_key: copilotKey,
            acceptance_rate: effectiveness.acceptance_rate,
            calibration_error: calibrationError,
            review_latency_avg: reviewLatency,
            policy_false_positives: metrics?.filter(m => m.metric_name === 'policy_false_positive').length || 0
        };
    }
};
