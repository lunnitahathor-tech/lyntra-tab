import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma, prismaAdmin } from "@/lib/db";

function getSession(req: NextRequest) {
    const email = req.cookies.get("session_email")?.value;
    const scope_mode = req.cookies.get("scope_mode")?.value || "GROUP";
    const company_id = req.cookies.get("company_id")?.value;
    return { email, scope_mode, company_id };
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        // FIXME: eth_bank_transactions does not support legacy flags like 'status_check_contabilizado'.
        // These flags should be handled via metadata or a separate auditing/reconciliation table.
        return NextResponse.json({ 
            error: "Feature not available in Hardened Core (Schema mismatch)", 
            details: "The current table eth_bank_transactions does not support legacy toggle flags." 
        }, { status: 501 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
