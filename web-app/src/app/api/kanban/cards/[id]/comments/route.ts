export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

type RouteParams = { id: string };

function jsonError(message: string, status = 400) {
    return NextResponse.json({ error: message }, { status });
}

function getSupabaseAdmin() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase Env Vars");
    return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET(_req: NextRequest, context: { params: Promise<RouteParams> }) {
    const { id } = await context.params;

    try {
        const supabase = getSupabaseAdmin();
        const { data: comments, error } = await supabase
            .from("eth_kanban_task_comments")
            .select("*, eth_users(name, email)")
            .eq("task_id", id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const dto = (comments ?? []).map((c: any) => ({
            id: c.id,
            task_id: c.task_id,
            user_id: c.author_id ?? null,
            content: c.body,
            created_at: c.created_at,
            user: c.eth_users
                ? { name: c.eth_users.name ?? null, email: c.eth_users.email ?? null }
                : null,
        }));

        return NextResponse.json(dto);
    } catch (error: any) {
        console.error("[KANBAN][COMMENTS][GET] ❌", error);
        return jsonError(error?.message || "Internal Server Error", 500);
    }
}

export async function POST(req: NextRequest, context: { params: Promise<RouteParams> }) {
    const { id } = await context.params;
    const user = await requireAuth(req);
    if (!user) return jsonError("Unauthorized", 401);

    try {
        const supabase = getSupabaseAdmin();
        const body = await req.json().catch(() => null);
        const content = (body?.content ?? "").toString().trim();

        if (!content) return jsonError("Missing content", 400);
        if (content.length > 4000) return jsonError("Content too long", 400);

        const { data: created, error } = await supabase
            .from("eth_kanban_task_comments")
            .insert({
                task_id: id,
                author_id: user.id,
                body: content,
            })
            .select("*, eth_users(name, email)")
            .single();

        if (error) throw error;

        const dto = {
            id: created.id,
            task_id: created.task_id,
            user_id: created.author_id ?? null,
            content: created.body,
            created_at: created.created_at,
            user: created.eth_users
                ? { name: created.eth_users.name ?? null, email: created.eth_users.email ?? null }
                : null,
        };

        return NextResponse.json(dto, { status: 201 });
    } catch (error: any) {
        console.error("[KANBAN][COMMENTS][POST] ❌", error);
        return jsonError(error?.message || "Internal Server Error", 500);
    }
}