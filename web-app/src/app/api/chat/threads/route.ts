/**
 * LYNTRA OS — API: Chat Threads CRUD
 * GET: list threads for a company
 * POST: create a new thread
 */
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
    console.log("[DEBUG] /api/chat/threads GET called");
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");
    console.log("[DEBUG] companyId:", companyId);

    if (!companyId) {
        return NextResponse.json({ error: "companyId required" }, { status: 400 });
    }

    try {
        console.log("[DEBUG] Fetching brain_threads for companyId:", companyId);
        let query = supabaseAdmin
            .from("brain_threads")
            .select("*")
            .eq("is_archived", false);

        if (companyId !== "all") {
            query = query.eq("company_id", companyId as any);
        }

        const { data, error } = await query
            .order("updated_at", { ascending: false })
            .limit(50);

        if (error) {
            console.error("[/api/chat/threads] Supabase error:", error.message);
            throw error;
        }

        console.log("[DEBUG] Found threads count:", data?.length || 0);

        // Map database fields to frontend expected types
        const mappedData = (data || []).map(t => ({
            ...t,
            context_table: t.linked_entity_type,
            context_id: t.linked_entity_id,
        }));

        return NextResponse.json({ data: mappedData });
    } catch (err: any) {
        console.error("[/api/chat/threads] GET error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");

    if (!companyId) {
        return NextResponse.json({ error: "companyId required" }, { status: 400 });
    }

    try {
        const body = await req.json();
        const { title, thread_type, context_table, context_id, created_by } = body;

        const { data, error } = await supabaseAdmin
            .from("brain_threads")
            .insert({
                company_id: companyId === "all" ? null : companyId,
                title: title || null,
                thread_type: thread_type || "CHANNEL",
                linked_entity_type: context_table || null,
                linked_entity_id: context_id || null,
                created_by: created_by || null,
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ 
            success: true, 
            data: {
                ...data,
                context_table: data.linked_entity_type,
                context_id: data.linked_entity_id
            } 
        });
    } catch (err: any) {
        console.error("[/api/chat/threads] POST error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
