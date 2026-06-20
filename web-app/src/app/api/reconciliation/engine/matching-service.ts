/**
 * Reconciliation Engine - Matching Service
 * Core logic for finding candidates, scoring and detecting anomalies.
 */

import { RecoCandidate, ConfidenceBand, AnomalySeverity } from '../../../(dashboard)/treasury/reconciliation/types';

export interface MatchingResult {
    candidates: RecoCandidate[];
    bestScore: number;
    confidenceBand: ConfidenceBand;
    anomalySeverity: AnomalySeverity | null;
    anomalyReason?: string;
}

export class MatchingEngine {
    /**
     * Finds candidates for a bank transaction against targets (ERP, AP, AR, etc.)
     */
    static async matchTransaction(tx: any, targets: any[]): Promise<MatchingResult> {
        const candidates: RecoCandidate[] = [];
        let anomalySeverity: AnomalySeverity = null;
        let anomalyReason = "";

        // 1. ANOMALY DETECTION (Rule-based)
        if (Math.abs(tx.amount) > 100000) {
            anomalySeverity = 'MED';
            anomalyReason = "Importe inusual para este tipo de cuenta.";
        }

        // 2. SCORING ENGINE
        targets.forEach(target => {
            let score = 0;
            const hits: string[] = [];
            const reasonParts: string[] = [];

            // Feature: Exact Amount
            if (Math.abs(tx.amount) === Math.abs(target.amount)) {
                score += 60;
                hits.push("Amount");
                reasonParts.push("Importe exacto coincidente");
            }

            // Feature: Reference Match (Simple mock)
            if (tx.reference && target.reference && tx.reference.includes(target.reference)) {
                score += 30;
                hits.push("Reference");
                reasonParts.push("Referencia encontrada en concepto");
            }

            // Feature: Date Window
            const txDate = new Date(tx.date);
            const targetDate = new Date(target.date);
            const diffDays = Math.abs((txDate.getTime() - targetDate.getTime()) / (1000 * 60 * 60 * 24));

            if (diffDays <= 3) {
                score += 10;
                hits.push("Date Range");
                reasonParts.push("Dentro de ventana de 3 días");
            }

            if (score > 10) {
                candidates.push({
                    id: crypto.randomUUID(),
                    matches: [],
                    targetType: target.type,
                    targetLabel: target.label,
                    counterparty: target.counterparty,
                    amount: target.amount,
                    currency: target.currency,
                    score: Math.min(score, 100),
                    confidence: score >= 90 ? 'HIGH' : score >= 60 ? 'MED' : 'LOW',
                    reason: reasonParts.join(". "),
                    ruleId: score >= 90 ? "RULE_EXACT_V1" : "RULE_FUZZY_ALPHA",
                    featureHits: hits
                });
            }
        });

        // Sort candidates by score
        candidates.sort((a, b) => b.score - a.score);

        const bestScore = candidates.length > 0 ? candidates[0].score : 0;
        const confidenceBand = bestScore >= 90 ? 'HIGH' : bestScore >= 60 ? 'MED' : 'LOW';

        return {
            candidates,
            bestScore,
            confidenceBand,
            anomalySeverity,
            anomalyReason
        };
    }
}
