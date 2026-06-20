export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

function jsonOk(data: unknown, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

function jsonFail(error: string, status = 400, details?: unknown) {
    return NextResponse.json({ success: false, error, details }, { status });
}

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * GET /api/operativa/work-items
 * Fetches unified work items for the current user/company scope.
 */
export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId") || req.cookies.get("company_id")?.value;
    const type = searchParams.get("type");
    const domain = searchParams.get("domain");

    try {
        const supabase = getSupabaseAdmin();
        
        let query = supabase
            .from("eth_work_items")
            .select(`
                *,
                eth_companies(name),
                eth_users:assigned_to(name, email)
            `)
            .order("priority", { ascending: false })
            .order("created_at", { ascending: false });

        if (companyId && companyId !== "all") {
            query = query.eq("company_id", companyId);
        } else {
            query = query.in("company_id", user.allowedCompanyIds);
        }

        if (type) query = query.eq("type", type);
        if (domain) query = query.eq("domain", domain);

        const { data, error } = await query;

        if (error) {
            // Fallback for demo if table doesn't exist yet
            if (error.code === '42P01') {
                console.warn("Table eth_work_items not found. Returning empty array.");
                return jsonOk([]);
            }
            throw error;
        }

        return jsonOk(data);
    } catch (error: any) {
        console.error("[API][WORK_ITEMS][GET] ❌", error);
        return jsonFail("Error fetching work items", 500, error?.message);
    }
}

/**
 * POST /api/operativa/work-items
 * Creates a new work item.
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    try {
        const body = await req.json();
        const supabase = getSupabaseAdmin();

        const { data, error } = await supabase
            .from("eth_work_items")
            .insert({
                ...body,
                created_by: user.id
            })
            .select()
            .single();

        if (error) throw error;
        return jsonOk(data, 201);
    } catch (error: any) {
        console.error("[API][WORK_ITEMS][POST] ❌", error);
        return jsonFail("Error creating work item", 500, error?.message);
    }
}
