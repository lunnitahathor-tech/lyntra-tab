import { SupabaseClient } from '@supabase/supabase-js';
import { MatchingEngine, DEFAULT_MATCHING_CONFIG } from '../treasury-engine/matching-engine';
import { safeLog } from '../safe-logger';
import { assertBusinessTableNotUsingMaster } from '../byod/master-client-guard';

/**
 * TenantMatchingService
 * Orchestrates the matching engine over Tenant data and persists results.
 */
export class TenantMatchingService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {
        assertBusinessTableNotUsingMaster(this.supabase, 'eth_matching_runs');
    }

    /**
     * Executes a matching run for a specific bank account.
     */
    async runMatchingForAccount(accountId: string, userId?: string) {
        safeLog.info(`Starting matching run for account ${accountId} on tenant ${this.tenantId}`);

        // 1. Create Run Record
        const { data: run, error: runErr } = await this.supabase
            .from('eth_matching_runs')
            .insert({
                account_id: accountId,
                status: 'running',
                created_by: userId
            })
            .select()
            .single();

        if (runErr) throw runErr;

        try {
            // 2. Fetch Unmatched Transactions
            const { data: transactions, error: txErr } = await this.supabase
                .from('eth_bank_transactions')
                .select('*')
                .eq('account_id', accountId)
                .eq('status', 'pending');

            if (txErr) throw txErr;

            // 3. Fetch Candidates (Invoices, Payments, etc.)
            // Note: In a real scenario, we'd fetch from eth_invoices, etc.
            // For now, we fetch from a generic candidates view or table.
            const { data: candidates, error: candErr } = await this.supabase
                .from('eth_reconciliation_candidates')
                .select('*')
                .eq('is_active', true);

            if (candErr) {
                // If the table doesn't exist yet, we'll use empty list
                safeLog.warn('Candidates table not found or error', candErr);
            }

            // 4. Run Logic
            const results = MatchingEngine.run(transactions || [], candidates || [], DEFAULT_MATCHING_CONFIG);

            // 5. Persist Results
            if (results.length > 0) {
                const { error: resErr } = await this.supabase
                    .from('eth_matching_results')
                    .insert(results.map(r => ({
                        run_id: run.id,
                        transaction_id: r.movement_id,
                        candidate_id: r.candidate_id,
                        candidate_type: r.candidate_type,
                        confidence: r.confidence,
                        reason: r.reason,
                        rule_applied: r.rule,
                        score_breakdown: r.score_breakdown,
                        status: 'suggested'
                    })));

                if (resErr) throw resErr;
            }

            // 6. Update Run Status
            await this.supabase
                .from('eth_matching_runs')
                .update({
                    status: 'completed',
                    total_transactions: (transactions || []).length,
                    matched_count: results.length,
                    completed_at: new Date().toISOString()
                })
                .eq('id', run.id);

            return { runId: run.id, matchedCount: results.length };

        } catch (err: any) {
            safeLog.error(`Matching run ${run.id} failed`, err);
            await this.supabase
                .from('eth_matching_runs')
                .update({
                    status: 'failed',
                    metadata: { error: err.message }
                })
                .eq('id', run.id);
            throw err;
        }
    }

    async getResultsForRun(runId: string) {
        const { data, error } = await this.supabase
            .from('eth_matching_results')
            .select('*, transaction:eth_bank_transactions(*)')
            .eq('run_id', runId);

        if (error) throw error;
        return data;
    }
}
