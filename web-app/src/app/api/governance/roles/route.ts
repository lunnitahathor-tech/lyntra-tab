import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, guardPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const getSupabaseAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase environment variables");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

/**
 * GOBIERNO DE ROLES (Catálogo Real)
 * GET: Lista roles con conteo de permisos asignados
 * POST: Crea un nuevo rol maestro
 */
export async function GET(req: NextRequest) {
    try {
      const userAuth = await requireAuth(req);
      const guard = guardPermission(userAuth, "admin", "users.manage");
      if (guard) return guard;

      const supabase = getSupabaseAdmin();

    // Traemos roles y sus permisos asociados (mediante la tabla puente)
    const { data: roles, error } = await supabase
      .from("eth_roles")
      .select(`
        *,
        permissions:eth_role_permissions(permission_action_key, permission_id)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: roles.map((r: any) => ({
        ...r,
        permissions_count: r.permissions?.length || 0,
        assigned_permissions: r.permissions?.map((p: any) => p.permission_id || p.permission_action_key) || []
      }))
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const manageGuard = guardPermission(userAuth, "governance", "governance.manage");
    if (manageGuard) return manageGuard;

    const body = await req.json();
    const { code, name, scope, description, security_level } = body;

    if (!code || !name || !scope) {
      return NextResponse.json({ success: false, error: "Datos de rol incompletos (code, name, scope son obligatorios)." }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data: newRole, error } = await supabase
      .from("eth_roles")
      .insert([{
        code: code.toLowerCase().trim().replace(/\s+/g, '_'),
        name: name.trim(),
        scope,
        description,
        security_level: security_level || 3,
        is_system: false,
        is_active: true
      }])
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      actor_user_id: userAuth.id,
      action: "ROLE_CREATE",
      message: `Rol maestro '${name}' creado.`,
      type: "ADMIN",
      result: "SUCCESS",
      meta: {
        role_id: newRole.id,
        role_code: newRole.code
      }
    });

    return NextResponse.json({ success: true, data: newRole });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PATCH: Actualiza un rol existente
 */
export async function PATCH(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const manageGuard = guardPermission(userAuth, "governance", "governance.manage");
    if (manageGuard) return manageGuard;

    const body = await req.json();
    const { id, name, description, is_active, security_level } = body;

    if (!id) return NextResponse.json({ success: false, error: "ID de rol requerido." }, { status: 400 });

    const supabase = getSupabaseAdmin();
    
    // Verificar si es un rol de sistema
    const { data: role } = await supabase.from("eth_roles").select("*").eq("id", id).single();
    if (role?.is_system && !userAuth.isSuperAdmin) {
        return NextResponse.json({ success: false, error: "No se puede modificar un rol del sistema sin privilegios de Super Administrador." }, { status: 403 });
    }

    const { data: updatedRole, error } = await supabase
      .from("eth_roles")
      .update({
        name,
        description,
        is_active,
        security_level,
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    await logAudit({
      actor_user_id: userAuth.id,
      action: "ROLE_UPDATE",
      message: `Rol '${updatedRole.name}' actualizado.`,
      type: "ADMIN",
      result: "SUCCESS",
      meta: { role_id: id }
    });

    return NextResponse.json({ success: true, data: updatedRole });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
