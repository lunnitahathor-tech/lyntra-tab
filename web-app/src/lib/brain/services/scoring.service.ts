import { 
    PriorityScore, 
    PriorityFactor, 
    RecommendationPriorityBand,
    BrainImpactScore
} from '../contracts';

/**
 * Scoring Service
 * Centralized engine for calculating operational priority scores
 * based on multi-signal inputs.
 */
export const ScoringService = {
    /**
     * Calculates priority score from impact and contextual signals.
     */
    calculatePriority(
        impact: BrainImpactScore,
        contextSignals: { key: string, value: number, desc: string }[] = []
    ): PriorityScore {
        const factors: PriorityFactor[] = [];
        let totalScore = 0;

        // 1. Impact Contribution (Weight: 60%)
        const impactWeight = 0.6;
        const impactContribution = impact.score * impactWeight;
        factors.push({
            factor: 'Impact Assessment',
            weight: impactWeight,
            contribution: impactContribution,
            description: `Base impact score of ${impact.score} from ${impact.severity}/${impact.criticality}`
        });
        totalScore += impactContribution;

        // 2. Proximity/Urgency Signal (Optional, Weight: 20%)
        const urgSignal = contextSignals.find(s => s.key === 'proximity');
        if (urgSignal) {
            const contribution = urgSignal.value * 0.2;
            factors.push({
                factor: 'Proximity',
                weight: 0.2,
                contribution,
                description: urgSignal.desc
            });
            totalScore += contribution;
        }

        // 3. Risk Propagation Signal (Weight: 20%)
        const riskSignal = contextSignals.find(s => s.key === 'propagation') || { value: 50, desc: 'Average risk depth' };
        const riskContribution = riskSignal.value * 0.2;
        factors.push({
            factor: 'Risk Propagation',
            weight: 0.2,
            contribution: riskContribution,
            description: riskSignal.desc
        });
        totalScore += riskContribution;

        // Clamp final score
        const finalScore = Math.min(100, Math.max(0, totalScore));

        return {
            score: finalScore,
            band: this.resolveBand(finalScore),
            factors,
            calculated_at: new Date().toISOString()
        };
    },

    resolveBand(score: number): RecommendationPriorityBand {
        if (score >= 85) return 'URGENT';
        if (score >= 60) return 'HIGH';
        if (score >= 30) return 'MEDIUM';
        return 'LOW';
    }
};
