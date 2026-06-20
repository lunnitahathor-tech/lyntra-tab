import { NextResponse } from 'next/server';
import { RecoCase } from '../../../(dashboard)/treasury/reconciliation/types';

/**
 * Cases Management API for Reconciliation Engine
 * Handling filtering by queues, cursor based pagination and search.
 */

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const queue = searchParams.get('queue') || 'REVIEW';
    const limit = parseInt(searchParams.get('limit') || '50');
    const cursor = searchParams.get('cursor'); // Opaque cursor for cursor-based pagination
    const onlyAnomalies = searchParams.get('only_anomalies') === 'true';

    // In a real scenario, this would use Prisma: 
    // db.reco_cases.findMany({ where: { queue, company_id }, cursor: { id: cursor }, take: limit })

    const mockCases = [
        {
            id: "case-001",
            date: "2026-03-03",
            bank: "Santander Global",
            account: "ES21 ... 4492",
            counterparty: "TECH SERVICES LTD",
            amount: -12500.00,
            currency: "EUR",
            targetType: "AP",
            targetLabel: "INV-2026-882",
            score: 98,
            confidence: "HIGH",
            status: "SUGGESTED",
            queue: "AUTO",
            anomSeverity: null,
            reasons: "Importe exacto y referencia UETR coincidente al 100%."
        },
        {
            id: "case-002",
            date: "2026-03-03",
            bank: "BBVA Treasury",
            account: "ES88 ... 1120",
            counterparty: "AMAZON WEB SERVICES",
            amount: -425.50,
            currency: "EUR",
            targetType: "AP",
            targetLabel: "Previsión Gasto IT",
            score: 82,
            confidence: "MED",
            status: "IN_REVIEW",
            queue: "REVIEW",
            anomSeverity: "LOW",
            anomReason: "Importe 15% superior a la media histórica.",
            reasons: "Referencia parcial. Coincidencia por importe y ventana de fecha."
        }
    ];

    return NextResponse.json({
        rows: mockCases.filter(c => c.queue === queue),
        count: mockCases.length,
        nextCursor: "opaque_next_cursor_id"
    });
}

// POST for Bulk Actions
export async function POST(req: Request) {
    const body = await req.json();
    const { action, caseIds, payload } = body;

    // Action types: CONFIRM_BULK, REJECT_BULK, ESCALATE_BULK, REINDEX
    console.log(`[RECONCILIATION] Applying ${action} on ${caseIds.length} items`);

    return NextResponse.json({
        success: true,
        message: `${caseIds.length} casos procesados correctamente con acción ${action}.`
    });
}
