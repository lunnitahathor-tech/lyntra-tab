import { TreasuryMovementRecord, TreasuryMovementDirection, TreasuryMovementStatus, TreasuryMovementLayer } from "../../treasury/contracts/movements";
import { EntityID } from "../../treasury/types";
import { GMath, GDate, GError } from "../../globals";
import crypto from "crypto";
import { supabaseAdmin } from "../../supabase-admin";

export interface RawBankTransaction {
    id?: string;
    date: string;
    value_date?: string;
    amount: number;
    currency: string;
    description: string;
    reference?: string;
    counterparty?: string;
    counterparty_iban?: string;
    metadata?: Record<string, any>;
}

/**
 * Service to transform varied bank data into the Lyntra OS Treasury Core model.
 * Ensures data integrity and idempotent ingestion.
 */
export class NormalizationService {

    /**
     * Persists raw data before normalization for absolute traceability (Phase 8 Hardening)
     */
    static async persistRawRecords(companyId: string, batchId: string, records: any[]): Promise<void> {
        const rawItems = records.map(r => ({
            company_id: companyId,
            import_batch_id: batchId,
            external_id: r.id || r.external_id,
            raw_payload: r,
            created_at: new Date().toISOString()
        }));

        const { error } = await supabaseAdmin
            .from('bank_raw_records')
            .insert(rawItems);

        if (error) {
            console.error("[NormalizationService] Failed to persist raw records:", error.message);
        }
    }

    /**
     * Normalizes a batch of raw transactions.
     */
    static normalizeBatch(
        companyId: string,
        accountId: EntityID,
        rawItems: RawBankTransaction[],
        importBatchId?: string
    ): Partial<TreasuryMovementRecord>[] {
        return rawItems.map(raw => this.normalizeItem(companyId, accountId, raw, importBatchId));
    }

    /**
     * Normalizes for the Hardened Core (eth_bank_transactions table)
     */
    static normalizeForHardened(
        companyId: string,
        accountId: string,
        rawItems: RawBankTransaction[]
    ): any[] {
        return rawItems.map(raw => {
            const amount = Number(raw.amount);
            return {
                company_id: companyId,
                product_id: accountId,
                posted_at: new Date(raw.date).toISOString(),
                amount: amount,
                description: raw.description,
                created_at: new Date().toISOString()
            };
        });
    }

    /**
     * Maps a single raw record to the internal movement contract.
     */
    static normalizeItem(
        companyId: string,
        accountId: EntityID,
        raw: RawBankTransaction,
        importBatchId?: string
    ): Partial<TreasuryMovementRecord> {
        const amount = Number(raw.amount);
        const direction: TreasuryMovementDirection = amount >= 0 ? 'INFLOW' : 'OUTFLOW';
        
        // Generate a hardened semantic fingerprint (Phase 8 Alignment)
        const fingerprint = this.generateFingerprint(accountId, raw);

        return {
            company_id: companyId,
            bank_account_id: accountId,
            import_batch_id: importBatchId,
            booking_date: new Date(raw.date).toISOString(),
            value_date: new Date(raw.value_date || raw.date).toISOString(),
            direction,
            amount: Math.abs(amount),
            currency: (raw.currency || 'EUR') as any,
            description: raw.description,
            reference: raw.reference,
            status: 'CONFIRMED', 
            layer: 'NORMALIZED',
            bank_reference: raw.id,
            fingerprint: fingerprint,
            reconciled_status: 'PENDING',
            counterparty_name: raw.counterparty,
            counterparty_iban: raw.counterparty_iban,
            metadata: {
                ...raw.metadata,
                normalization_version: '2.0',
                fingerprint
            }
        };
    }

    /**
     * Generates a unique hash based on transaction attributes.
     * Used when the bank doesn't provide a unique ID.
     */
    private static generateFingerprint(accountId: string, raw: RawBankTransaction): string {
        const data = `${accountId}|${raw.date}|${raw.amount}|${raw.description}|${raw.reference || ''}`;
        return crypto.createHash("sha256").update(data).digest("hex");
    }
}
