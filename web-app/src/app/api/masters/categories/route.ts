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

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");

        const supabase = getSupabaseAdmin();

        // Obtener categorías globales (company_id is null) Y de la empresa si se especifica
        let query = supabase.from("eth_master_categories").select("*");
        
        if (companyId && companyId !== "all") {
            query = query.or(`company_id.is.null,company_id.eq.${companyId}`);
        } else {
            query = query.is("company_id", null);
        }

        const { data, error } = await query.order("name", { ascending: true });

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user || user.security_level < 8) {
            return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
        }

        const body = await req.json();
        const { name, color, icon, company_id } = body;

        if (!name) return NextResponse.json({ success: false, error: "Name is required" }, { status: 400 });

        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from("eth_master_categories")
            .insert({ name, color, icon, company_id })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
