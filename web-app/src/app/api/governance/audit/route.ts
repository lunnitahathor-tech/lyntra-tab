export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * GET: Fetch audit logs for a target user or all audit logs
 */
export async function GET(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    if (!userAuth.isSuperAdmin) {
      return NextResponse.json({ success: false, error: "Acceso denegado." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const targetUserId = searchParams.get("targetUserId");
    const limit = parseInt(searchParams.get("limit") || "50");

    const supabase = getSupabaseAdmin();

    // We search for events where meta->target_user_id matches OR user_id (actor) matches
    let query = supabase
      .from("eth_activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (targetUserId) {
        // Find logs where the target user is involved (either as actor or as target in meta)
        query = query.or(`user_id.eq.${targetUserId},meta->>target_user_id.eq.${targetUserId}`);
    } else {
        // General admin logs (filter by audit-like types)
        query = query.in("type", ["ADMIN", "CRITICAL", "SECURITY", "WARNING"]);
    }

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({ success: true, data: data ?? [] });

  } catch (error: any) {
    console.error("[API][AUDIT] GET failure:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
