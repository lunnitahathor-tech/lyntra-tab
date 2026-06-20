
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");
        
        let query = supabaseAdmin
            .from("eth_calendar_events")
            .select("*");

        if (companyId && companyId !== "all") {
            query = query.eq("company_id", companyId);
        } else if (!user.isSuperAdmin) {
            const allowedIds = user.allowedCompanyIds || [];
            if (allowedIds.length > 0) {
                query = query.in("company_id", allowedIds);
            } else {
                return NextResponse.json({ success: true, data: [] });
            }
        }

        const { data, error } = await query.order("start_date", { ascending: true });
        if (error) throw error;

        return NextResponse.json({ success: true, data: data || [] });
    } catch (error: any) {
        console.error("[CALENDAR][GET] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

        const body = await req.json();
        let { 
            company_id, title, description, event_type, status, 
            priority, start_date, end_date, all_day 
        } = body;

        // Determination of company host
        if (!company_id || company_id === "all") {
            company_id = user.allowedCompanyIds[0] || null;
            if (!company_id && !user.isSuperAdmin) {
                return NextResponse.json({ success: false, error: "Seleccione una empresa." }, { status: 400 });
            }
        }

        if (!title?.trim() || !start_date) {
            return NextResponse.json({ success: false, error: "Título y fecha son obligatorios" }, { status: 400 });
        }

        const insertPayload = {
            company_id,
            title: title.trim(),
            description: description || null,
            event_type: event_type || "meeting",
            status: status || "scheduled",
            priority: priority || "medium",
            start_date,
            end_date: end_date || null,
            all_day: !!all_day,
            created_by: user.id
        };

        const { data, error } = await supabaseAdmin
            .from("eth_calendar_events")
            .insert(insertPayload)
            .select()
            .single();

        if (error) throw error;

        // Audit Log
        await logAudit({
            user_id: user.id,
            company_id,
            action: "CREATE_EVENT",
            entity: "eth_calendar_events",
            entity_id: data.id,
            details: `Evento creado: ${data.title}`,
            result: "SUCCESS"
        });

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error("[CALENDAR][POST] ❌", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

// PUT and DELETE for a specific event are handled in:
// src/app/api/operativa/calendar/events/[id]/route.ts
