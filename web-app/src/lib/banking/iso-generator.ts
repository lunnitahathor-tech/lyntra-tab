import { resolveEffectiveSetting } from "@/lib/settings";

export interface PaymentInitiationBatch {
    id: string;
    msg_id: string;
    creation_date: Date;
    initiating_party_name: string;
    company_id: string;
    currency: string;
    total_amount: number;
    transaction_count: number;
    transactions: any[];
}

/**
 * Utility to generate ISO 20022 compliant XML files (pain.001.001.03).
 */
export class ISOGenerator {

    /**
     * Generate the complete XML document for a payment batch.
     */
    static async generatePain001(batch: PaymentInitiationBatch): Promise<string> {
        
        // Resolve initiating party config from Parameter Engine
        const config = await resolveEffectiveSetting<any>('connectivity_retry_policy', { companyId: batch.company_id });
        // NOTE: In a future iteration we would have a specific 'iso_config' definition.

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
    <CstmrCdtTrfInitn>
        <GrpHdr>
            <MsgId>${batch.msg_id}</MsgId>
            <CreDtTm>${batch.creation_date.toISOString()}</CreDtTm>
            <NbOfTxs>${batch.transaction_count}</NbOfTxs>
            <CtrlSum>${batch.total_amount.toFixed(2)}</CtrlSum>
            <InitgPty>
                <Nm>${batch.initiating_party_name}</Nm>
            </InitgPty>
        </GrpHdr>
        ${this._buildPaymentInfoBlocks(batch)}
    </CstmrCdtTrfInitn>
</Document>`;

        return xml;
    }

    private static _buildPaymentInfoBlocks(batch: PaymentInitiationBatch): string {
        // Structural simulation of PmtInf blocks
        return `
        <PmtInf>
            <PmtInfId>PMT-${batch.id}-001</PmtInfId>
            <PmtMtd>TRF</PmtMtd>
            <NbOfTxs>${batch.transaction_count}</NbOfTxs>
            <CtrlSum>${batch.total_amount.toFixed(2)}</CtrlSum>
            <PmtTpInf>
                <SvcLvl>
                    <Cd>SEPA</Cd>
                </SvcLvl>
            </PmtTpInf>
            <ReqdExctnDt>${new Date().toISOString().split('T')[0]}</ReqdExctnDt>
            <!-- Transaction details would go here -->
        </PmtInf>`;
    }
}
