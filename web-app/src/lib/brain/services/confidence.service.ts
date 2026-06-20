import { 
    CopilotConfidenceScore, 
    ConfidenceBand, 
    ConfidenceSignal, 
    AdvancedContextPlan,
    BrainAiContextSource
} from '../contracts';

/**
 * Confidence Service
 * Calculates normalized confidence scores and bands based on context quality,
 * policy friction, and historical evidence calibration.
 */
export const ConfidenceService = {
    /**
     * Assesses confidence for an AI run result.
     */
    async calculateConfidence(
        contextPlan: AdvancedContextPlan,
        sources: BrainAiContextSource[],
        policyOutcome: { allowed: boolean, risk_flags: string[] }
    ): Promise<CopilotConfidenceScore> {
        let score = 0.8; // Base baseline
        const signals: ConfidenceSignal[] = [];

        // 1. Context Quality Signal
        if (sources.length === 0) {
            score -= 0.5;
            signals.push({
                signal: 'Missing Context',
                weight: 0.5,
                description: 'No operational context sources provided.',
                impact: 'negative'
            });
        } else if (contextPlan.total_tokens > 4000) {
            score -= 0.1;
            signals.push({
                signal: 'Context Noise',
                weight: 0.1,
                description: 'High volume of context may introduce noise.',
                impact: 'negative'
            });
        }

        // 2. Policy Friction Signal
        if (policyOutcome.risk_flags.length > 0) {
            const riskDeduction = policyOutcome.risk_flags.length * 0.15;
            score -= riskDeduction;
            signals.push({
                signal: 'Policy Friction',
                weight: riskDeduction,
                description: `Risk flags detected: ${policyOutcome.risk_flags.join(', ')}`,
                impact: 'negative'
            });
        }

        // 3. Evidence Coverage
        const evidenceSignal = this.assessEvidenceCoverage(sources);
        score += evidenceSignal.adjustment;
        signals.push({
            signal: 'Evidence Coverage',
            weight: Math.abs(evidenceSignal.adjustment),
            description: evidenceSignal.description,
            impact: evidenceSignal.adjustment >= 0 ? 'positive' : 'negative'
        });

        // Clamp score
        const finalScore = Math.max(0, Math.min(1, score));

        return {
            score: finalScore,
            band: this.resolveBand(finalScore),
            signals,
            explanation: this.generateExplanation(finalScore, signals),
            calibrated_at: new Date().toISOString()
        };
    },

    assessEvidenceCoverage(sources: BrainAiContextSource[]): { adjustment: number, description: string } {
        const hasDocuments = sources.some(s => s.type === 'attachment');
        const hasSnapshots = sources.some(s => s.type === 'snapshot');

        if (hasDocuments && hasSnapshots) {
            return { adjustment: 0.1, description: 'Multiple evidence sources combined (Docs + Data).' };
        }
        if (!hasDocuments && !hasSnapshots) {
            return { adjustment: -0.2, description: 'Lacks hard evidence (no docs or snapshots).' };
        }
        return { adjustment: 0, description: 'Single-source evidence coverage.' };
    },

    resolveBand(score: number): ConfidenceBand {
        if (score >= 0.85) return 'HIGH';
        if (score >= 0.6) return 'MEDIUM';
        if (score >= 0.3) return 'LOW';
        return 'UNCERTAIN';
    },

    generateExplanation(score: number, signals: ConfidenceSignal[]): string {
        const primary = signals.reduce((prev, current) => (prev.weight > current.weight) ? prev : current);
        return `Confidence ${this.resolveBand(score)} primarily due to ${primary.signal.toLowerCase()}.`;
    }
};
