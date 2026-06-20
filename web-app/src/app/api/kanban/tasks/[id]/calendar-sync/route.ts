import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { logSystemError } from "@/lib/logging/zonaFallos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;

    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 7) {
        return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
    }

    if (!user.company_id) {
        return NextResponse.json({ error: "company_id missing in auth context" }, { status: 400 });
    }

    try {
        const timestamp = new Date().toISOString();
        const requestData = {
            status: "pending_sync",
            requested_at: timestamp,
            requested_by: user.id,
            target: "calendar_module",
        };

        // Asegura aislamiento multi-tenant: solo tareas de SU empresa
        const { data, error } = await supabase
            .from("eth_kanban_tasks")
            .update({
                calendar_meta: requestData,
                updated_at: timestamp,
            })
            .eq("id", id)
            .eq("company_id", user.company_id)
            .select()
            .single();

        if (error) throw error;
        if (!data) {
            return NextResponse.json({ error: "Task not found" }, { status: 404 });
        }

        await supabase.from("eth_activity_log").insert({
            company_id: user.company_id,
            user_id: user.id,
            action: "CALENDAR_SYNC_REQUEST",
            resource: "kanban_task",
            resource_id: id,
            payload: requestData,
        });

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        await logSystemError({
            severity: "ERROR",
            source: "api/kanban/tasks/[id]/calendar-sync",
            message: error?.message || "Unknown error",
            userId: user?.id,
        });

        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}