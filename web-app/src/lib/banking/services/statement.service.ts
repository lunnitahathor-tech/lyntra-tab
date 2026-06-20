import { supabaseAdmin } from "@/lib/supabase-admin";
import { GError } from "@/lib/globals";
import { NormalizationService, RawBankTransaction } from "./normalization.service";
import { BankSyncRun } from "../contracts/connectivity";
import crypto from "crypto";

export class BankStatementService {

    /**
     * Executes a full synchronization run for a connection.
     * Hardened Phase 8 version: Full Traceability + Snapshots
     */
    static async processSyncRun(
        connectionId: string, 
        companyId: string, 
        bankAccountId: string,
        rawItems: RawBankTransaction[],
        currentBalance: number,
        currency: string
    ): Promise<BankSyncRun> {
        const runId = crypto.randomUUID();
        const batchId = crypto.randomUUID();
        const start = new Date().toISOString();

        try {
            // 1. Create Sync Run Header
            const { error: runErr } = await supabaseAdmin
                .from('bank_sync_runs')
                .insert({
                    id: runId,
                    connection_id: connectionId,
                    company_id: companyId,
                    started_at: start,
                    status: 'RUNNING',
                    movements_ingested: 0,
                    movements_duplicated: 0
                });

            if (runErr) throw runErr;

            // 2. Create Import Batch (Phase 8 Requirement B)
            const { error: batchErr } = await supabaseAdmin
                .from('bank_import_batches')
                .insert({
                    id: batchId,
                    company_id: companyId,
                    connection_id: connectionId,
                    source_type: 'API_SYNC',
                    status: 'PROCESSING',
                    record_count: rawItems.length,
                    created_at: start
                });

            if (batchErr) throw batchErr;

            // 3. Persist Raw Records (Phase 8 Requirement B)
            await NormalizationService.persistRawRecords(companyId, batchId, rawItems);

            // 4. Normalize Movements (Hardened Version)
            const hardenedMovements = NormalizationService.normalizeForHardened(companyId, bankAccountId, rawItems);

            // 5. Insert Normalized Movements
            const { data: insertedMovements, error: insertErr } = await supabaseAdmin
                .from('eth_bank_transactions')
                .insert(hardenedMovements)
                .select();

            if (insertErr) throw insertErr;

            const ingestedCount = insertedMovements?.length || 0;
            const duplicatedCount = rawItems.length - ingestedCount;

            // 6. Capture Balance Snapshot (Phase 8 Requirement A)
            await this.captureBalanceSnapshot(companyId, bankAccountId, runId, currentBalance, currency);

            // 7. Update Batch & Run Status
            const [batchUpdate, runUpdate] = await Promise.all([
                 supabaseAdmin.from('bank_import_batches').update({ status: 'COMPLETED' }).eq('id', batchId),
                 supabaseAdmin
                    .from('bank_sync_runs')
                    .update({
                        status: 'COMPLETED',
                        completed_at: new Date().toISOString(),
                        movements_ingested: ingestedCount,
                        movements_duplicated: duplicatedCount
                    })
                    .eq('id', runId)
                    .select()
                    .single()
            ]);

            if (runUpdate.error) throw runUpdate.error;
            return runUpdate.data as BankSyncRun;

        } catch (error: any) {
            console.error("[BankStatementService] Sync run failed:", error);
            
            await Promise.all([
                supabaseAdmin.from('bank_sync_runs').update({ status: 'FAILED', error_log: error.message }).eq('id', runId),
                supabaseAdmin.from('bank_import_batches').update({ status: 'FAILED' }).eq('id', batchId)
            ]);
            
            throw new GError("Sync run failed: " + error.message);
        }
    }

    /**
     * Records a point-in-time balance snapshot (Phase 8 Requirement A)
     */
    static async captureBalanceSnapshot(
        companyId: string,
        bankAccountId: string,
        syncRunId: string,
        amount: number,
        currency: string
    ): Promise<void> {
        const { error } = await supabaseAdmin
            .from('bank_balance_snapshots')
            .insert({
                company_id: companyId,
                bank_account_id: bankAccountId,
                sync_run_id: syncRunId,
                balance_date: new Date().toISOString(),
                amount,
                currency,
                balance_type: 'BOOKING'
            });

        if (error) {
            console.error("[BankStatementService] Failed to capture snapshot:", error.message);
        }
    }
}
