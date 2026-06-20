import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { guardPermission } from "@/lib/rbac";

const getSupabaseAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase environment variables");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

function normalizeCompanyRole(role: unknown) {
  const raw = typeof role === "string" ? role.trim().toLowerCase() : "";
  if (!raw || raw === "operador") return "operator";
  if (raw === "administrador") return "admin";
  return raw;
}

function shouldTryLegacyMembership(error: any) {
  const message = `${error?.message || ""} ${error?.details || ""} ${error?.hint || ""}`;
  return error?.code === "PGRST204" || /role_in_company|role_in_co|status|joined_at|is_active/i.test(message);
}

async function upsertMembership(supabase: ReturnType<typeof getSupabaseAdmin>, payload: Record<string, any>) {
  const { data: existing, error: lookupError } = await supabase
    .from("eth_user_companies")
    .select("user_id, company_id")
    .eq("user_id", payload.user_id)
    .eq("company_id", payload.company_id)
    .limit(1)
    .maybeSingle();

  if (lookupError) return { data: null, error: lookupError };

  if (existing?.user_id && existing?.company_id) {
    return supabase
      .from("eth_user_companies")
      .update(payload)
      .eq("user_id", payload.user_id)
      .eq("company_id", payload.company_id)
      .select()
      .single();
  }

  return supabase
    .from("eth_user_companies")
    .insert(payload)
    .select()
    .single();
}

/**
 * POST: Link a user to a company
 */
export async function POST(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const guard = guardPermission(userAuth, "admin", "users.manage");
    if (guard) return guard;

    const { userId, companyId, roleInCompany } = await req.json();
    console.log("[API][COMPANIES][POST] Linking:", { userId, companyId, roleInCompany });

    if (!userId || !companyId) {
      return NextResponse.json({ success: false, error: "Missing data" }, { status: 400 });
    }

    const finalRole = normalizeCompanyRole(roleInCompany);
    const supabase = getSupabaseAdmin();

    let { data, error } = await upsertMembership(supabase, {
        user_id: userId,
        company_id: companyId,
        role_in_co: finalRole,
        is_active: true,
        status: "ACTIVE",
        joined_at: new Date().toISOString()
    });

    if (error && shouldTryLegacyMembership(error)) {
      console.warn("[API][COMPANIES][POST] Legacy membership schema failed, trying modern columns:", error.message);
      ({ data, error } = await upsertMembership(supabase, {
        user_id: userId,
        company_id: companyId,
        role_in_company: finalRole,
        status: "active",
        joined_at: new Date().toISOString()
      }));
    }

    if (error) {
       console.error("[API][COMPANIES][POST] Database Error:", error.message, error.details);
       throw error;
    }

    await logAudit({
        actor_user_id: userAuth.id,
        target_user_id: userId,
        action: "COMPANY_LINK",
        message: `Usuario vinculado a empresa ID: ${companyId}`,
        type: "ADMIN",
        result: "SUCCESS",
        company_id: companyId
    });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE: Unlink a user from a company
 */
export async function DELETE(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const guard = guardPermission(userAuth, "admin", "users.manage");
    if (guard) return guard;

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const companyId = searchParams.get("companyId");

    if (!userId || !companyId) {
       return NextResponse.json({ success: false, error: "Missing IDs" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    const { error } = await supabase
      .from("eth_user_companies")
      .delete()
      .eq("user_id", userId)
      .eq("company_id", companyId);

    if (error) throw error;

    await logAudit({
        actor_user_id: userAuth.id,
        target_user_id: userId,
        action: "COMPANY_UNLINK",
        message: `Usuario desvinculado de empresa ID: ${companyId}`,
        type: "ADMIN",
        result: "SUCCESS",
        company_id: companyId
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PATCH: Update user role in a company
 */
export async function PATCH(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const guard = guardPermission(userAuth, "admin", "users.manage");
    if (guard) return guard;

    const { userId, companyId, role } = await req.json();

    if (!userId || !companyId || !role) {
      return NextResponse.json({ success: false, error: "Missing data" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const finalRole = normalizeCompanyRole(role);

    let { error } = await supabase
      .from("eth_user_companies")
      .update({ role_in_co: finalRole, status: "ACTIVE", is_active: true })
      .eq("user_id", userId)
      .eq("company_id", companyId);

    if (error && shouldTryLegacyMembership(error)) {
      ({ error } = await supabase
        .from("eth_user_companies")
        .update({ role_in_company: finalRole, status: "active" })
        .eq("user_id", userId)
        .eq("company_id", companyId));
    }

    if (error) throw error;

    await logAudit({
        actor_user_id: userAuth.id,
        target_user_id: userId,
        action: "COMPANY_ROLE_UPDATE",
        message: `Rol actualizado a ${finalRole} en empresa ID: ${companyId}`,
        type: "ADMIN",
        result: "SUCCESS",
        company_id: companyId
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
