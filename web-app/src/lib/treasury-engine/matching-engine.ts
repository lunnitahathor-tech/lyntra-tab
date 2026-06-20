import { GDate, GMath } from "../globals";
import { ReconciliationCandidate, ReconciliationEngineResult } from '../treasury/contracts/reconciliation';
import { BankTransaction } from '../treasury/contracts/banking';
import { MatchingConfig } from "@/contracts/config/domain-configs";

export type { BankTransaction, ReconciliationCandidate, ReconciliationEngineResult };

/**
 * @deprecated Use ReconciliationCandidate from treasury/contracts
 */
export type MatchCandidate = ReconciliationCandidate;

/**
 * @deprecated Use ReconciliationEngineResult from treasury/contracts
 */
export type MatchResult = ReconciliationEngineResult;

export const DEFAULT_MATCHING_CONFIG: MatchingConfig = {
    confidenceThreshold: 60,
    amountTolerance: 0.05,
    dateProximityDays: 2,
    fuzzyMatchThreshold: 0.6
};

export class MatchingEngine {
    /**
     * Attempts to find the best matches for a list of bank transactions.
     */
    static run(
        transactions: BankTransaction[], 
        candidates: ReconciliationCandidate[],
        config: MatchingConfig = DEFAULT_MATCHING_CONFIG
    ): ReconciliationEngineResult[] {
        const results: any[] = [];

        for (const tx of transactions) {
            let bestMatch: ReconciliationEngineResult | null = null;

            for (const candidate of candidates) {
                const match = this.evaluateMatch(tx, candidate, config);
                // Dynamic Threshold
                if (match && match.confidence >= config.confidenceThreshold && (!bestMatch || match.confidence > bestMatch.confidence)) {
                    bestMatch = match;
                }
            }

            if (bestMatch) {
                results.push(bestMatch);
            }
        }

        return results as ReconciliationEngineResult[];
    }

    private static evaluateMatch(
        tx: BankTransaction, 
        candidate: ReconciliationCandidate,
        config: MatchingConfig
    ): ReconciliationEngineResult | null {
        // Hard Block: Currency must match
        if (tx.currency !== candidate.currency) return null;

        const score_breakdown = {
            amount: 0,
            date: 0,
            reference: 0,
            counterparty: 0
        };

        const txAmount = GMath.abs(tx.amount);
        const candAmount = GMath.abs(candidate.amount);
        const diffAmount = GMath.abs(txAmount - candAmount);

        // 1. AMOUNT MATCH (Linear Decay)
        if (diffAmount === 0) {
            score_breakdown.amount = 100;
        } else if (diffAmount <= config.amountTolerance) {
            score_breakdown.amount = 80;
        } else if (diffAmount <= config.amountTolerance * 5) {
            score_breakdown.amount = 40;
        }

        // 2. DATE PROXIMITY (Linear Decay)
        const txDate = (new GDate(tx.posted_date || tx.value_date) as any).getTime();
        const candDate = (new GDate(candidate.date) as any).getTime();
        const diffDays = GMath.abs(txDate - candDate) / (1000 * 60 * 60 * 24);

        if (diffDays <= config.dateProximityDays) {
            score_breakdown.date = 100;
        } else if (diffDays <= config.dateProximityDays * 3) {
            score_breakdown.date = 60;
        } else if (diffDays <= 7) {
            score_breakdown.date = 30;
        }

        // 3. REFERENCE MATCH (Fuzzy Inclusion)
        const normalizedDesc = (tx.description || "").toLowerCase();
        const normalizedRef = (candidate.reference || "").toLowerCase();

        if (normalizedRef.length > 3 && normalizedDesc.includes(normalizedRef)) {
            score_breakdown.reference = 100;
        } else if (this.fuzzyInclusion(normalizedDesc, normalizedRef, config.fuzzyMatchThreshold)) {
            score_breakdown.reference = 70;
        }

        // 4. COUNTERPARTY MATCH (Candidate Entity vs Tx Description)
        const counterparty = (candidate.entity || "").toLowerCase();
        if (counterparty.length > 2 && normalizedDesc.includes(counterparty)) {
            score_breakdown.counterparty = 100;
        } else if (this.fuzzyInclusion(normalizedDesc, counterparty, config.fuzzyMatchThreshold)) {
            score_breakdown.counterparty = 50;
        }

        // WEIGHTED CALCULATION
        // Weights: Amount (40%), Reference (30%), Date (20%), Counterparty (10%)
        const confidence = Math.round(
            (score_breakdown.amount * 0.4) +
            (score_breakdown.reference * 0.3) +
            (score_breakdown.date * 0.2) +
            (score_breakdown.counterparty * 0.1)
        );

        if (confidence < config.confidenceThreshold) return null;

        let rule = "MULTIPLE_CRITERIA";
        if (score_breakdown.amount === 100 && score_breakdown.reference === 100) rule = "EXACT_REF_AMOUNT";
        else if (score_breakdown.amount === 100) rule = "EXACT_AMOUNT";

        return {
            movement_id: tx.id,
            candidate_id: candidate.id,
            candidate_type: candidate.source_type,
            confidence: GMath.min(confidence, 100),
            reason: this.generateReason(score_breakdown),
            rule,
            score_breakdown
        };
    }

    private static generateReason(sb: any): string {
        const parts = [];
        if (sb.amount >= 80) parts.push("Importe coincide");
        if (sb.reference >= 70) parts.push("Referencia encontrada");
        if (sb.date >= 60) parts.push("Fecha cercana");
        if (sb.counterparty >= 50) parts.push("Contrapartida probable");
        return parts.join(" | ") || "Coincidencia heurística baja";
    }

    private static fuzzyInclusion(source: string, target: string, threshold: number): boolean {
        const parts = (target as any).split(/[\s-]+/).filter((p: string) => p.length > 2);
        if ((parts as any[]).length === 0) return false;
        const matches = (parts as any[]).filter((p: string) => source.includes(p));
        return (matches as any[]).length / (parts as any[]).length > threshold;
    }
}
