import { NextRequest, NextResponse } from 'next/server';

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        const { id: batchId } = await context.params;

        // Simulación de generación de XML ISO 20022 (pain.001.001.03)
        const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.03">
    <CstmrCdtTrfInitn>
        <GrpHdr>
            <MsgId>LYNTRA-${batchId}-${Date.now()}</MsgId>
            <CreDtTm>${new Date().toISOString()}</CreDtTm>
            <NbOfTxs>142</NbOfTxs>
            <CtrlSum>450200.00</CtrlSum>
            <InitgPty>
                <Nm>LYNTRA OS ENTERPRISE</Nm>
            </InitgPty>
        </GrpHdr>
        <!-- Simulation of multiple PmtInf blocks here -->
    </CstmrCdtTrfInitn>
</Document>`;

        // En un entorno real, aquí se usaría una librería de construcción de XML 
        // y se guardaría el registro en la DB como 'SENT'

        return new NextResponse(mockXml, {
            status: 200,
            headers: {
                'Content-Type': 'application/xml',
                'Content-Disposition': `attachment; filename="SEPA_CT_${batchId}.xml"`,
            },
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to generate ISO 20022 file' }, { status: 500 });
    }
}
