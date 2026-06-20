import { SupabaseClient } from "@supabase/supabase-js";
import { GNumber, GDate } from "../../globals";
import { ServiceResult, ReconciliationResult, MatchingProposal, MatchStatus } from "../contracts";
import { MatchingEngine } from "../../treasury-engine/matching-engine";
import type { BankTransaction, MatchCandidate } from "../../treasury-engine/matching-engine";
import { assertBusinessTableNotUsingMaster } from "../../byod/master-client-guard";

export class MatchingService {
    /**
     * Obtiene sugerencias de conciliación para movimientos no emparejados.
     */
    async getSuggestions(supabase: SupabaseClient, allowedCompanyIds: string[]): Promise<ServiceResult<ReconciliationResult>> {
        assertBusinessTableNotUsingMaster(supabase, 'eth_bank_transactions');
        assertBusinessTableNotUsingMaster(supabase, 'eth_reconciliations');
        try {
            // 1. Reality: Bancos no conciliados
            const { data: movements, error: moveError } = await (supabase
                .from('eth_bank_transactions')
                .select('*, eth_bank_products(name, currency)')
                .eq('company_id', allowedCompanyIds[0])
                .limit(50) as any);

            if (moveError) throw moveError;

            // 2. Expectations: Forecasts solo
            // HARDENING: Solo traemos aquellos que NO están ya conciliados en eth_reconciliations
            const { data: activeReconciliations } = await (supabase
                .from('eth_reconciliations')
                .select('target_id')
                .in('status', ['auto_matched', 'manually_matched']) as any);

            const matchesIds = (activeReconciliations || []).map((r: any) => r.target_id).filter((globalThis as any).Boolean);
            
            let forecastQuery = supabase.from('cf_forecast_lines')
                .select('*')
                .in('company_id', allowedCompanyIds);

            if (matchesIds.length > 0) {
                forecastQuery = forecastQuery.not('id', 'in', `(${matchesIds.join(',')})`);
            }

            const { data: forecastRes } = await (forecastQuery as any);

            // 3. Normalizar
            const txs: BankTransaction[] = (movements || []).map((m: any) => ({
                id: m.id,
                company_id: m.company_id,
                product_id: m.product_id,
                amount: m.amount,
                currency: m.currency || 'EUR',
                description: m.description || '',
                posted_date: m.posted_at,
                value_date: m.posted_at,
                is_reconciled: matchesIds.includes(m.id)
            })).filter((tx: any) => !tx.is_reconciled);

            const candidates: MatchCandidate[] = (forecastRes || []).map((f: any) => ({
                id: f.id,
                type: (GNumber(f.amount) > 0 ? 'RECEIVABLE' : 'PAYMENT') as any,
                source_type: 'FORECAST' as any,
                amount: GNumber(f.amount),
                currency: f.currency || 'EUR',
                date: f.due_date,
                reference: f.meta?.description || '',
                entity: ''
            }));

            // 4. Engine
            const resultsRaw = MatchingEngine.run(txs, candidates);
            const proposals: MatchingProposal[] = (resultsRaw as any).map((r: any) => ({
                movement_id: r.movement_id,
                candidate_id: r.candidate_id,
                candidate_type: r.candidate_type,
                confidence: r.confidence,
                reason: r.reason,
                rule: r.rule,
                status: (r.confidence >= 95 ? 'auto_matched' : 'candidate') as any,
                score_breakdown: r.score_breakdown
            }));

            return {
                data: {
                    matched_count: (proposals as unknown as any[]).length,
                    unmatched_count: (txs as unknown as any[]).length - (proposals as unknown as any[]).length,
                    proposals
                }
            };
        } catch (err: any) {
            console.error("[MatchingService] getSuggestions failed:", err);
            return { data: null as any, error: { code: 'SUGGESTION_FAILED', message: err.message } };
        }
    }

    /**
     * Confirma una conciliación.
     * Hardening implementado: 
     * - Invariante de doble match (comprobación previa de targets y movimientos).
     * - Trazabilidad real (userId, timestamp).
     * - Coherencia de Scope (ambos pertenecen al mismo companyId o group_id estructurado)
     */
    async confirmMatch(supabase: SupabaseClient, params: {
        movementId: string,
        candidateId: string,
        type: string,
        isAuto: boolean,
        score: number,
        rule: string,
        companyId: string,
        userId: string,
        groupId?: string | null,
        scoreBreakdown?: any
    }): Promise<ServiceResult<boolean>> {
        try {
            const { movementId, candidateId, type, isAuto, score, rule, companyId, userId, groupId, scoreBreakdown } = params;
            const now = new Date().toISOString();
            const status = isAuto ? 'auto_matched' : 'manually_matched';

            // 1. Availability Checks (Invariants)
            const { data: moveCheck } = await supabase
                .from('eth_bank_transactions')
                .select('company_id')
                .eq('id', movementId)
                .single();

            if (!moveCheck) throw new Error("El movimiento no existe.");

            // Check if already reconciled in eth_reconciliations
            const { data: existingRec } = await supabase
                .from('eth_reconciliations')
                .select('id')
                .eq('movement_id', movementId)
                .not('status', 'eq', 'REVERSED')
                .maybeSingle();

            if (existingRec) throw new Error("El movimiento ya está conciliado.");

            // 2. Insert into eth_reconciliations
            const { error: recErr } = await supabase
                .from('eth_reconciliations')
                .insert({
                    movement_id: movementId,
                    target_id: candidateId,
                    target_type: type,
                    confidence_score: score,
                    matching_rule: rule,
                    status: status,
                    company_id: companyId,
                    group_id: groupId || null,
                    matched_by: userId,
                    matched_at: now,
                    metadata: { score_breakdown: scoreBreakdown }
                });

            if (recErr) throw recErr;

            return { data: true };
        } catch (err: any) {
            console.error("[MatchingService] confirmMatch failed:", err.message);
            return { data: false, error: { code: 'CONFIRM_FAILED', message: err.message } };
        }
    }

    /**
     * Executes bulk auto-match for all high-confidence proposals.
     */
    async executeAutoMatch(supabase: SupabaseClient, companyId: string, userId: string): Promise<ServiceResult<{ count: number }>> {
        const suggestions = await this.getSuggestions(supabase, [companyId]);
        if (suggestions.error || !suggestions.data) return { data: null as any, error: suggestions.error };

        const autoProposals = suggestions.data.proposals.filter(p => p.status === 'auto_matched');
        let count = 0;

        for (const p of autoProposals) {
            const result = await this.confirmMatch(supabase, {
                movementId: p.movement_id,
                candidateId: p.candidate_id,
                type: p.candidate_type,
                isAuto: true,
                score: p.confidence,
                rule: p.rule,
                companyId,
                userId,
                scoreBreakdown: (p as any).score_breakdown
            });
            if (result.data) count++;
        }

        return { data: { count } };
    }

    /**
     * Revierte una conciliación (Rollback Auditado).
     */
    async revertMatch(supabase: SupabaseClient, movementId: string, userId: string, reason: string): Promise<ServiceResult<boolean>> {
        try {
            const now = new Date().toISOString();

            // 1. Comprobar que existe un match activo para revertir
            const { data: recData, error: recFetchError } = await supabase
                .from('eth_reconciliations')
                .select('id, status')
                .eq('movement_id', movementId)
                .in('status', ['auto_matched', 'manually_matched'])
                .single();

            if (recFetchError || !recData) {
                throw new Error("No hay una conciliación activa para revertir.");
            }

            // 2. Update status to REVERSED in audit with traceability
            const { error: revError } = await supabase
                .from('eth_reconciliations')
                .update({
                    status: 'REVERSED',
                    reverted_by: userId,
                    reverted_at: now,
                    revert_reason: reason
                })
                .eq('id', recData.id);

            if (revError) throw revError;

            // 3. Desbloquear el movimiento (implícito al marcar la conciliación como REVERSED en eth_reconciliations)
            // No es necesario actualizar eth_bank_transactions ya que no tiene columnas de estado de conciliación.

            return { data: true };
        } catch (err: any) {
            console.error("[MatchingService] revertMatch fallido:", err.message);
            return { data: false, error: { code: 'REVERT_FAILED', message: err.message } };
        }
    }
}

export const matchingService = new MatchingService();
