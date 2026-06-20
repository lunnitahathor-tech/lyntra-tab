
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { id } = await params;
        const body = await req.json();

        const allowed = [
            "title", "description", "event_type", "status",
            "priority", "start_date", "end_date", "all_day",
            "assigned_user_id", "tags", "color",
        ];

        const updates: Record<string, any> = {};
        for (const key of allowed) {
            if (key in body) updates[key] = body[key];
        }

        const { data, error } = await supabaseAdmin
            .from("eth_calendar_events")
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        // Audit Log
        await logAudit({
            user_id: user.id,
            company_id: data.company_id,
            action: "UPDATE_EVENT",
            entity: "eth_calendar_events",
            entity_id: id,
            details: `Evento actualizado: ${data.title}`,
            result: "SUCCESS"
        });

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error("[CALENDAR][PUT] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { id } = await params;

        // Get company_id before delete for audit
        const { data: event } = await supabaseAdmin
            .from("eth_calendar_events")
            .select("company_id, title")
            .eq("id", id)
            .maybeSingle();

        const { error } = await supabaseAdmin
            .from("eth_calendar_events")
            .delete()
            .eq("id", id);

        if (error) throw error;

        // Audit Log
        if (event) {
            await logAudit({
                user_id: user.id,
                company_id: event.company_id,
                action: "DELETE_EVENT",
                entity: "eth_calendar_events",
                entity_id: id,
                details: `Evento eliminado: ${event.title}`,
                result: "SUCCESS"
            });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("[CALENDAR][DELETE] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
