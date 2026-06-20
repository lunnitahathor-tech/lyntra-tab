import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: Request) {
    try {
        const { companyId } = await request.json();

        if (!companyId) {
            return NextResponse.json({ error: "companyId is required" }, { status: 400 });
        }

        const { error } = await supabaseAdmin
            .from("eth_notifications")
            .update({ is_read: true })
            .eq("company_id", companyId)
            .eq("is_read", false);

        if (error) {
            console.error("Error marking as read:", error);
            throw error;
        }

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
    }
}
