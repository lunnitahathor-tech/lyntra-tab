export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

import { getTreasurySession } from "@/lib/treasury/session";
import { fiscalService } from "@/lib/treasury/services/fiscal.service";
import { logAudit } from "@/lib/audit";
import { GDate } from "@/lib/globals";

export async function GET(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { allowedCompanyIds } = session;
        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("company_id") || undefined;

        const { data, warnings } = await fiscalService.getGlobalStats(allowedCompanyIds, companyId);

        await logAudit({
            userId: (session as any).userId || 'SYSTEM',
            companyId: companyId || allowedCompanyIds[0] || null,
            action: "VIEW",
            resourceType: "fiscal_calendar",
            resourceId: "events",
            resourceName: "Calendario Fiscal",
            details: `Consulta de calendario fiscal. ${data.deadlines.length} eventos encontrados.`,
            status: "SUCCESS"
        });

        return NextResponse.json({ 
            success: true, 
            data: data.deadlines || [],
            meta: {
                generated_at: (new GDate() as any).toISOString(),
                warnings: warnings.length > 0 ? warnings : undefined
            }
        });
    } catch (error: any) {
        console.error("❌ [API Fiscal Calendar] Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        const supabase = getSupabaseAdmin();

        const { data, error } = await supabase
            .from("eth_fiscal_calendar")
            .insert({
                ...body,
                created_by: user.id
            })
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
