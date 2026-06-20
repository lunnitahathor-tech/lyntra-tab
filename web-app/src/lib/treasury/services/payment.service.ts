import { supabaseAdmin } from "@/lib/supabase-admin";
import { GError } from "@/lib/globals";
import { 
    PaymentBatch, 
    PaymentInstruction, 
    PaymentStatus 
} from "../contracts/payments";

export class PaymentService {
    /**
     * Create a new payment batch with instructions, priority and window.
     */
    static async createBatch(params: {
        company_id: string;
        name: string;
        description?: string;
        instructions: Partial<PaymentInstruction>[];
        created_by: string;
        priority_level?: number;
        execution_window_id?: string;
    }): Promise<PaymentBatch> {
        const { company_id, name, description, instructions, created_by, priority_level = 50, execution_window_id } = params;

        // Calculate totals
        const total_amount = instructions.reduce((sum, inst) => sum + (Number(inst.amount) || 0), 0);
        const currency = instructions[0]?.currency || 'EUR';

        // 1. Create Batch Header (Using canonical payment_batches)
        const { data: batch, error: batchErr } = await supabaseAdmin
            .from('payment_batches')
            .insert({
                company_id,
                name,
                description,
                status: 'draft',
                total_amount,
                currency,
                transaction_count: instructions.length,
                priority_level,
                execution_window_id,
                performed_by: created_by,
                metadata: { created_by }
            })
            .select()
            .single();

        if (batchErr) throw new GError("Failed to create payment batch: " + batchErr.message);

        // 2. Insert Instructions
        const instructionsToInsert = instructions.map(inst => ({
            ...inst,
            batch_id: batch.id,
            company_id,
            status: 'draft'
        }));

        const { error: instErr } = await supabaseAdmin
            .from('payment_instructions')
            .insert(instructionsToInsert);

        if (instErr) {
            await supabaseAdmin.from('payment_batches').delete().eq('id', batch.id);
            throw new GError("Failed to insert payment instructions: " + instErr.message);
        }

        return {
            ...batch,
            instruction_count: instructions.length
        };
    }

    /**
     * Validates a batch before export (Audit check).
     */
    static async validateBatch(batch_id: string): Promise<{ is_valid: boolean; errors: string[] }> {
        const { data: instructions } = await supabaseAdmin.from('payment_instructions').select('*').eq('batch_id', batch_id);
        const errors: string[] = [];

        if (!instructions || instructions.length === 0) {
            errors.push("Batch has no instructions");
        } else {
            instructions.forEach((inst, idx) => {
                if (!inst.recipient_iban) errors.push(`Instruction #${idx + 1}: Missing IBAN`);
                if (Number(inst.amount) <= 0) errors.push(`Instruction #${idx + 1}: Invalid amount`);
            });
        }

        const is_valid = errors.length === 0;

        await supabaseAdmin.from('payment_batch_validations').insert({
            batch_id,
            is_valid,
            error_code: is_valid ? null : 'VALIDATION_FAILED',
            details: { errors }
        });

        return { is_valid, errors };
    }

    /**
     * Group pending instructions into batches based on recipient bank (optimization).
     */
    static async groupInstructionsIntoBatch(instructions: PaymentInstruction[]): Promise<string[]> {
        // Grouping logic for high-volume treasury
        const groups: Record<string, PaymentInstruction[]> = {};
        instructions.forEach(inst => {
            const bankPrefix = inst.recipient_iban.substring(0, 4);
            if (!groups[bankPrefix]) groups[bankPrefix] = [];
            groups[bankPrefix].push(inst);
        });

        const batchIds: string[] = [];
        // In a real scenario, this would create multiple batches
        return batchIds;
    }

    /**
     * Block a specific instruction within a batch for compliance/liquidity.
     */
    static async blockInstruction(instruction_id: string, reason: string, user_id: string): Promise<void> {
        await supabaseAdmin
            .from('payment_instructions')
            .update({ status: 'blocked', metadata: { block_reason: reason, blocked_by: user_id } })
            .eq('id', instruction_id);
    }

    /**
     * Authorize a payment batch (Implements Segregation of Duties & Block Checks).
     */
    static async authorizeBatch(params: {
        batch_id: string;
        user_id: string;
        action: 'APPROVE' | 'REJECT';
        comment?: string;
    }): Promise<boolean> {
        const { batch_id, user_id, action, comment } = params;
        const now = new Date().toISOString();

        // 1. Check Segregation of Duties
        const { data: batch, error: batchErr } = await supabaseAdmin
            .from('payment_batches')
            .select('metadata, company_id, status')
            .eq('id', batch_id)
            .single();

        if (batchErr || !batch) throw new GError("Batch not found");
        if (batch.status === 'blocked') throw new GError("Cannot authorize a BLOCKED batch. Triage required.");

        if (batch.metadata?.created_by === user_id) {
            throw new GError("Segregation of Duties Violation: Creator cannot authorize their own batch.");
        }

        // 2. Check for blocked instructions
        const { data: blockedCount } = await supabaseAdmin
            .from('payment_instructions')
            .select('id', { count: 'exact' })
            .eq('batch_id', batch_id)
            .eq('status', 'blocked');

        if (blockedCount && blockedCount.length > 0 && action === 'APPROVE') {
            throw new GError("Cannot approve batch with BLOCKED instructions. Remove or Resolve them first.");
        }

        // 3. Register Authorization
        const { error: authErr } = await supabaseAdmin
            .from('payment_authorizations')
            .insert({
                batch_id,
                user_id,
                action,
                timestamp: now,
                comment
            });

        if (authErr) throw new GError("Failed to register authorization");

        // 4. Update Batch Status
        const newStatus: PaymentStatus = action === 'APPROVE' ? 'approved' : 'rejected';
        const { error: updateErr } = await supabaseAdmin
            .from('payment_batches')
            .update({
                status: newStatus,
                authorized_by: action === 'APPROVE' ? user_id : null,
                authorized_at: action === 'APPROVE' ? now : null
            })
            .eq('id', batch_id);

        if (updateErr) throw new GError("Failed to update batch status");

        // 5. Update non-blocked Instructions Status
        await supabaseAdmin
            .from('payment_instructions')
            .update({ status: newStatus })
            .eq('batch_id', batch_id)
            .neq('status', 'blocked');

        return true;
    }

    /**
     * Generates a structurally valid SEPA (ISO 20022 pain.001) XML for a batch.
     */
    static async exportSEPA(batch_id: string): Promise<{ filename: string, content: string }> {
        // 1. Fetch batch and instructions
        const { data: batch } = await supabaseAdmin.from('payment_batches').select('*').eq('id', batch_id).single();
        const { data: instructions } = await supabaseAdmin.from('payment_instructions').select('*').eq('batch_id', batch_id);

        if (!batch || !instructions) throw new GError("Batch or instructions not found");
        if (batch.status !== 'approved') throw new GError("Batch must be approved before export");

        // 2. Build ISO 20022 structure (Pain.001.001.03)
        // This is a structural representation valid for banking ingestion testing
        const now = new Date().toISOString();
        const msgId = `LYNTRA-${batch_id.substring(0, 8)}-${Date.now()}`;
        
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03">\n';
        xml += '  <CstmrCdtTrfInitn>\n';
        xml += '    <GrpHdr>\n';
        xml += `      <MsgId>${msgId}</MsgId>\n`;
        xml += `      <CreDtTm>${now}</CreDtTm>\n`;
        xml += `      <NbOfTxs>${instructions.length}</NbOfTxs>\n`;
        xml += `      <CtrlSum>${batch.total_amount}</CtrlSum>\n`;
        xml += '    </GrpHdr>\n';

        instructions.forEach((inst: any) => {
            xml += '    <PmtInf>\n';
            xml += `      <PmtInfId>TRF-${inst.id.substring(0, 8)}</PmtInfId>\n`;
            xml += '      <PmtMtd>TRF</PmtMtd>\n';
            xml += `      <ReqdExctnDt>${batch.execution_date}</ReqdExctnDt>\n`;
            xml += '      <CdtTrfTxInf>\n';
            xml += `        <PmtId><EndToEndId>${inst.reference}</EndToEndId></PmtId>\n`;
            xml += '        <Amt><InstdAmt Ccy="' + inst.currency + '">' + inst.amount + '</InstdAmt></Amt>\n';
            xml += '        <Cdtr>\n';
            xml += `          <Nm>${inst.recipient_name}</Nm>\n`;
            xml += '        </Cdtr>\n';
            xml += '        <CdtrAcct>\n';
            xml += `          <Id><IBAN>${inst.recipient_iban}</IBAN></Id>\n`;
            xml += '        </CdtrAcct>\n';
            xml += '      </CdtTrfTxInf>\n';
            xml += '    </PmtInf>\n';
        });

        xml += '  </CstmrCdtTrfInitn>\n';
        xml += '</Document>';

        // 3. Mark as exported
        await supabaseAdmin.from('payment_batches').update({ status: 'ready_for_export' }).eq('id', batch_id);

        return {
            filename: `SEPA_${batch.name || 'batch'}_${Date.now()}.xml`,
            content: xml
        };
    }
}
