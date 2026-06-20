import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get("companyId");

    if (!companyId) {
        return NextResponse.json({ error: "companyId is required" }, { status: 400 });
    }

    try {
        let query = supabaseAdmin
            .from("eth_notifications")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(50);

        if (companyId !== "all") {
            query = query.eq("company_id", companyId);
        }

        const { data: notifications, error } = await query;

        if (error) {
            console.error("Error fetching notifications:", error);
            throw error;
        }

        // Format for the frontend
        const formatted = (notifications || []).map((n) => {
            const date = new globalThis.Date(n.created_at);
            const now = new globalThis.Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMins / 60);

            let timeStr = "Hace un momento";
            if (diffHours >= 24) {
                const diffDays = Math.floor(diffHours / 24);
                timeStr = diffDays === 1 ? "Ayer" : `Hace ${diffDays} días`;
            } else if (diffHours > 0) {
                timeStr = `Hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
            } else if (diffMins > 0) {
                timeStr = `Hace ${diffMins} min`;
            }

            return {
                id: n.id,
                title: n.title,
                message: n.message,
                time: timeStr.toUpperCase(),
                unread: !n.is_read
            };
        });

        return NextResponse.json({
            notifications: formatted,
            unreadCount: formatted.filter(n => n.unread).length
        });
    } catch (err: any) {
        return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
    }
}
