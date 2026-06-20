import { NextResponse } from 'next/server';
import { RecoAuditLog } from '../../../(dashboard)/treasury/reconciliation/types';

/**
 * Audit Service for Reconciliation
 * Append-only immutable log logic
 */

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { caseId, action, note, before, after, userId } = body;

        // In a real scenario, this would write to reco_audit_log table
        // We ensure it's append-only by only allowing INSERT through this API

        const logEntry = {
            id: crypto.randomUUID(),
            caseId,
            action,
            note,
            before: before || {},
            after: after || {},
            user: userId || "SYSTEM_USER",
            timestamp: new Date().toISOString(),
            type: 'USER_ACTION'
        };

        console.log(`[AUDIT] ${action} on Case ${caseId} by User ${userId}`);

        return NextResponse.json({
            success: true,
            log: logEntry
        });

    } catch (error) {
        return NextResponse.json({ error: "Failed to append audit log" }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const caseId = searchParams.get('caseId');

    // Mock response for audit timeline
    const logs = [
        {
            id: "1",
            action: "CASO_CREADO",
            note: "Motor de conciliación ejecutado para el rango 2026-03-01/07.",
            user: "Matching Engine v2",
            timestamp: "2026-03-03T09:00:12Z",
            type: 'system'
        },
        {
            id: "2",
            action: "ASIGNADO_A_REVIEW",
            note: "Confianza MED (82%). Diferencia de importe > 5% vs histórico.",
            user: "Lyntra AI",
            timestamp: "2026-03-03T09:00:13Z",
            type: 'system'
        }
    ];

    return NextResponse.json({ logs });
}
