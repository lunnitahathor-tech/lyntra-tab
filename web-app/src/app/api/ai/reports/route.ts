
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/rbac';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';
import { ConsolidationEngine } from '@/lib/treasury-engine/consolidation-engine';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Listar reportes generados
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");

        let query = supabaseAdmin
            .from("brain_snapshots")
            .select("*")
            .order("created_at", { ascending: false });

        if (companyId) {
            query = query.eq("company_id", companyId);
        } else {
            query = query.in("company_id", user.allowedCompanyIds || []);
        }

        const { data, error } = await query;
        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

/**
 * POST: Generar un nuevo reporte ejecutivo (Snapshot)
 */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { companyId, type, title } = await req.json();

        const consolidation = new ConsolidationEngine();
        const data = await consolidation.aggregateGroupData([companyId]);

        const { data: snapshot, error } = await supabaseAdmin
            .from("brain_snapshots")
            .insert({
                company_id: companyId,
                snapshot_type: type || 'DAILY_EXECUTIVE',
                title: title || `Reporte Ejecutivo - ${new Date().toLocaleDateString()}`,
                summary: `Análisis consolidado de liquidez. Caja total: ${data.totalCash.toLocaleString()} EUR.`,
                payload: data,
                generated_by_user_id: user.id
            })
            .select()
            .single();

        if (error) throw error;

        await logAudit({
            userId: user.id!,
            action: 'AI_REPORT_GENERATE',
            entityId: snapshot.id,
            entityType: 'ai_snapshot',
            details: `Reporte ${type} generado para la empresa.`,
            companyId
        });

        return NextResponse.json({ success: true, data: snapshot });
    } catch (error: any) {
        console.error('[AI][REPORTS] ❌', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
