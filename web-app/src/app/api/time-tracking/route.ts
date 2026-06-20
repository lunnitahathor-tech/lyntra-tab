/**
 * LYNTRA OS — API: Time Tracking Sessions
 * GET:  list sessions for a task or user
 * POST: start a new session (play)
 * PATCH: stop a session (pause)
 */
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("companyId");
    const taskId = searchParams.get("taskId");
    const userId = searchParams.get("userId");

    if (!companyId) {
        return NextResponse.json({ error: "companyId required" }, { status: 400 });
    }

    try {
        let query = supabaseAdmin
            .from("eth_task_time_sessions")
            .select("*")
            .eq("company_id", companyId)
            .order("started_at", { ascending: false })
            .limit(50);

        if (taskId) query = query.eq("task_id", taskId);
        if (userId) query = query.eq("user_id", userId);

        const { data, error } = await query;
        if (error) throw error;

        // Enrich with is_active flag
        const enriched = (data || []).map((s: any) => ({
            ...s,
            is_active: !s.stopped_at,
        }));

        return NextResponse.json({ data: enriched });
    } catch (err: any) {
        console.error("[/api/time-tracking] GET error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// Start a new time session (play)
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { company_id, task_id, user_id } = body;

        if (!company_id || !task_id || !user_id) {
            return NextResponse.json(
                { error: "company_id, task_id, user_id required" },
                { status: 400 }
            );
        }

        // First, stop any existing active session for this user+task
        await supabaseAdmin
            .from("eth_task_time_sessions")
            .update({
                stopped_at: new Date().toISOString(),
            })
            .eq("company_id", company_id)
            .eq("task_id", task_id)
            .eq("user_id", user_id)
            .is("stopped_at", null);

        // Start new session
        const { data, error } = await supabaseAdmin
            .from("eth_task_time_sessions")
            .insert({
                company_id,
                task_id,
                user_id,
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data: { ...data, is_active: true } });
    } catch (err: any) {
        console.error("[/api/time-tracking] POST error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// Stop a session (pause)
export async function PATCH(req: Request) {
    try {
        const body = await req.json();
        const { session_id } = body;

        if (!session_id) {
            return NextResponse.json({ error: "session_id required" }, { status: 400 });
        }

        // Calculate seconds_total
        const { data: session } = await supabaseAdmin
            .from("eth_task_time_sessions")
            .select("started_at")
            .eq("id", session_id)
            .single();

        if (!session) {
            return NextResponse.json({ error: "Session not found" }, { status: 404 });
        }

        const stoppedAt = new Date().toISOString();
        const secondsTotal = Math.max(
            0,
            Math.floor((new Date(stoppedAt).getTime() - new Date(session.started_at).getTime()) / 1000)
        );

        const { data, error } = await supabaseAdmin
            .from("eth_task_time_sessions")
            .update({
                stopped_at: stoppedAt,
                seconds_total: secondsTotal,
            })
            .eq("id", session_id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data: { ...data, is_active: false } });
    } catch (err: any) {
        console.error("[/api/time-tracking] PATCH error:", err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
