import { NextResponse } from "next/server";
import {
  requireAuth,
  guardPermission,
  getSupabaseAdmin,
  rbacUnauthorized,
} from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuth(request);
  } catch {
    return rbacUnauthorized();
  }

  const { id } = await params;
  const adminClient = getSupabaseAdmin();

  try {
    const { data, error } = await adminClient
      .from("eth_companies")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ success: false, error: "NOT_FOUND" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuth(request);
  } catch {
    return rbacUnauthorized();
  }

  const rbacError = guardPermission(user, "governance", "companies.manage");
  if (rbacError) return rbacError;

  const adminClient = getSupabaseAdmin();

  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {
      name: body.name,
      legal_name: body.legal_name || body.name,
      cif: body.tax_id || body.cif,
      metadata: {
        ...(typeof body.metadata === "object" && body.metadata ? body.metadata : {}),
        logo_url: body.logo_url || body.metadata?.logo_url || undefined,
      },
    };

    if (body.code) updateData.code = body.code;
    if (body.company_code) updateData.code = body.company_code;

    if (body.is_active !== undefined) {
      updateData.is_active = body.is_active;
    } else if (body.status === "ACTIVE") {
      updateData.is_active = true;
    } else if (body.status === "INACTIVE") {
      updateData.is_active = false;
    }

    const { data, error } = await adminClient
      .from("eth_companies")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      userId: user.id,
      action: "UPDATE",
      resourceType: "company",
      resourceId: id,
      resourceName: body.name,
      details: { changes: updateData },
      result: "SUCCESS",
    });

    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    await logAudit({
      userId: user.id,
      action: "UPDATE",
      resourceType: "company",
      resourceId: (await params).id,
      result: "ERROR",
      details: { error: e.message },
    });
    return NextResponse.json({ error: "INTERNAL_ERROR", message: e.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let user;
  try {
    user = await requireAuth(request);
  } catch {
    return rbacUnauthorized();
  }

  const rbacError = guardPermission(user, "governance", "companies.manage");
  if (rbacError) return rbacError;

  const adminClient = getSupabaseAdmin();

  try {
    const { id } = await params;

    const { data: co } = await adminClient
      .from("eth_companies")
      .select("name")
      .eq("id", id)
      .maybeSingle();

    const { count, error: countError } = await adminClient
      .from("eth_treasury_movements")
      .select("*", { count: "exact", head: true })
      .eq("company_id", id);

    if (countError) {
      throw new Error("Error al verificar movimientos vinculados.");
    }

    if (count !== null && count > 0) {
      return NextResponse.json(
        {
          error: "COMPANY_HAS_TREASURY_MOVEMENTS",
          message: "La empresa no puede borrarse porque tiene movimientos de tesorería vinculados.",
        },
        { status: 409 }
      );
    }

    await adminClient.from("eth_user_companies").delete().eq("company_id", id);

    const { error } = await adminClient.from("eth_companies").delete().eq("id", id);
    if (error) throw error;

    await logAudit({
      userId: user.id,
      action: "DELETE",
      resourceType: "company",
      resourceId: id,
      resourceName: co?.name || "unknown",
      result: "SUCCESS",
    });

    return NextResponse.json({ success: true });
  } catch (e: any) {
    await logAudit({
      userId: user.id,
      action: "DELETE",
      resourceType: "company",
      resourceId: (await params).id,
      result: "ERROR",
      details: { error: e.message },
    });
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
