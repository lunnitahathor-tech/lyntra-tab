export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

function jsonOk(data: unknown) {
    return NextResponse.json({ success: true, data });
}

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * GET /api/kanban/notes
 */
export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    const { searchParams } = new URL(req.url);
    let companyId = searchParams.get("company_id");
    if (!companyId || companyId === "all" || companyId === "undefined") {
        companyId = "all";
    }

    const requestedUserId = searchParams.get("user_id") || user.id;

    try {
        const supabase = getSupabaseAdmin();

        // Si se piden notas de otro usuario, validar permisos
        if (requestedUserId !== user.id && user.security_level < 9) {
            return jsonFail("Audit Privilege Required", 403);
        }

        console.log("[KANBAN][NOTES][GET] user:", user.id, "reqUser:", requestedUserId, "coId:", companyId);
        let query = supabase
            .from("eth_user_notes")
            .select("id, title, body, is_done, created_at, category")
            .eq("user_id", requestedUserId);
            
        if (companyId !== "all") {
            query = query.eq("company_id", companyId);
        } else {
            const allowedIds = user.allowedCompanyIds || [];
            if (allowedIds.length > 0) {
                query = query.in("company_id", allowedIds);
            }
            // in dev mode if empty, we return all (no filter)
        }
        
        const { data: notes, error } = await query
            .order("created_at", { ascending: false });

        if (error) throw error;

        // Normalizar nombres de campos para el front si es necesario
        const normalized = (notes || []).map(n => ({
            id: n.id,
            title: n.title,
            content: n.body,
            is_completed: n.is_done,
            created_at: n.created_at,
            category: n.category
        }));

        return jsonOk(normalized);
    } catch (error: any) {
        console.error("[KANBAN][NOTES][GET] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}

/**
 * POST /api/kanban/notes
 */
export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return jsonFail("Unauthorized", 401);

    try {
        const body = await req.json().catch(() => ({}));
        const title = typeof body?.title === "string" ? body.title.trim() : "";
        let companyId = typeof body?.company_id === "string" ? body.company_id : null;
        const category = typeof body?.category === "string" && body.category.trim() ? body.category.trim() : "General";

        if (!title) return jsonFail("title is required", 400);

        if (!companyId || companyId === "all" || companyId === "undefined") {
            const allowedIds = user.allowedCompanyIds || [];
            if (allowedIds.length > 0) {
                companyId = allowedIds[0];
            } else if (process.env.NODE_ENV !== "production") {
                companyId = "4d50e78a-2719-45d1-b595-fe0b3031f818"; // DEV Fallback
            } else {
                return jsonFail("No se pudo determinar el contexto de empresa.", 400);
            }
        }

        const supabase = getSupabaseAdmin();
        const insertData = {
            user_id: user.id,
            company_id: companyId,
            title,
            category,
            body: ""
        };
        console.log("[KANBAN][NOTES][POST] Preparando insert:", JSON.stringify(insertData));
        
        const { data: note, error } = await supabase
            .from("eth_user_notes")
            .insert(insertData)
            .select()
            .single();

        if (error) {
            console.error("[KANBAN][NOTES][POST] DB ERROR:", JSON.stringify(error));
            throw error;
        }

        const normalized = {
            id: note.id,
            title: note.title,
            content: note.body,
            is_completed: note.is_done,
            created_at: note.created_at,
            category: note.category
        };

        return jsonOk(normalized);
    } catch (error: any) {
        console.error("[KANBAN][NOTES][POST] ❌", error);
        return jsonFail(error?.message || "Internal Server Error", 500);
    }
}
