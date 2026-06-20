export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, guardPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { tenantRequiredResponse } from "@/lib/api-response";

type RequestBody = {
  email?: string;
  username?: string;
  full_name?: string;
  role?: string;
  department?: string;
  company_id?: string | null;
  manual_password?: string;
};

/**
 * Get the Supabase Admin client with service_role key to bypass RLS
 */
function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error("[API][USERS] Missing Supabase secret keys!");
    throw new Error("Missing Supabase environment variables: url or service_role_key");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function normalizeText(value: unknown, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.trim();
}

function normalizeEmail(value: unknown): string {
  return normalizeText(value).toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildTempPassword(): string {
  const randomA = Math.random().toString(36).slice(2, 8);
  const randomB = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `Lyntra!${randomA}${randomB}9`;
}

function roleToSecurityLevel(role: string): number {
  const normalized = role.trim().toLowerCase();
  if (["super_admin", "superadmin", "platform_admin", "root", "owner", "super admin"].includes(normalized)) return 9;
  if (["admin", "administrador"].includes(normalized)) return 8;
  if (["manager", "director", "gestor", "gerente", "jefe"].includes(normalized)) return 6;
  return 1;
}

function toErrorMessage(error: any): string {
  return error?.message || error?.error_description || "Unknown error";
}

/**
 * GET: Fetch all active users for governance including company links
 */
export async function GET(req: NextRequest) {
  try {
    console.log("[API][USERS][GET] Syncing matrix...");
    const userAuth = await requireAuth(req);
    
    // Check permission
    const permissionGuard = guardPermission(userAuth, "users", "users.view");
    if (permissionGuard) return permissionGuard;

    const { tenantId, supabase: tenantClient } = await getTenantClientFromRequest(req);
    if (!tenantId || !tenantClient) return tenantRequiredResponse();

    const supabase = getSupabaseAdmin();
    console.log("[API][USERS][GET] Syncing matrix (Phase 1: Basic profiles)");
    
    // Phase 1: Fetch users basic info
    const { data: users, error: usersError } = await tenantClient
      .from("eth_users")
      .select("*")
      .order("created_at", { ascending: false });

    if (usersError) {
       console.error("[API][USERS][GET] Profiles Error:", usersError.message);
       throw usersError;
    }

    console.log(`[API][USERS][GET] Phase 2: Memberships for ${users?.length || 0} users.`);

    // Phase 2: Fetch memberships separately and join companies in memory.
    // Avoid PostgREST embed ambiguity: eth_user_companies has multiple FKs to eth_companies.
    const { data: memberships, error: membError } = await tenantClient
      .from("eth_user_companies")
      .select(`
        user_id,
        company_id,
        role_in_co,
        is_active,
        status
      `)
      .order("created_at", { ascending: false });

    if (membError) {
        console.error("[API][USERS][GET] Memberships error:", membError.message);
    }

    const { data: allCompanies, error: allCompaniesError } = await tenantClient
      .from("eth_companies")
      .select("id,name,code")
      .order("name", { ascending: true });

    if (allCompaniesError) {
        console.error("[API][USERS][GET] Companies error:", allCompaniesError.message);
    }

    const companiesById = new Map((allCompanies || []).map((company: any) => [company.id, company]));

    console.log(`[API][USERS][GET] Loaded ${allCompanies?.length || 0} total companies. Aggregating ${memberships?.length || 0} memberships for ${users?.length || 0} user nodes.`);

    // Phase 3: Manual Join with persistent God-Mode for SuperAdmins
    const mappedUsers = (users || []).map(u => {
      const userMemberships = memberships?.filter((m: any) => 
        m.user_id && u.id && m.user_id.toString().toLowerCase() === u.id.toString().toLowerCase()
      ) || [];

      const isGodMode = u.security_level >= 9 || u.is_super_admin;
      
      // If SuperAdmin, ensure they have ALL companies even if DB rows are missing
      if (isGodMode) {
          // Use allCompanies if available (preferring complete list over memberships)
          const companyList = (allCompanies && Array.isArray(allCompanies) && allCompanies.length > 0) 
              ? allCompanies
              : memberships?.map((m: any) => m.company).filter((c: any) => c && c.id) || [];
          
          console.log(`[API][USERS][GET] SuperAdmin ${u.id}: using ${companyList.length} companies from ${allCompanies && Array.isArray(allCompanies) ? 'DB' : 'fallback'}`);
          
          const uniqueCompanies = Array.from(new Set(companyList.map((c: any) => c.id)))
              .map(id => companyList.find((c: any) => c.id === id));
          
          return {
            ...u,
            companies: uniqueCompanies.map((c: any) => {
              const existing = userMemberships.find((m: any) => m.company_id === c.id);
              return {
                company_id: c.id,
                company_name: c.name || "Unknown",
                company_code: c.code || "UNK",
                role_in_company: existing?.role_in_co || "admin",
                is_active: true,
                origin: isGodMode && !existing ? "BYPASS" : "DIRECT",
                modules: { banks: "APPROVE", treasury: "APPROVE", payments: "APPROVE", risks: "APPROVE", config: "APPROVE" },
                exceptions: 0
              };
            })
          };
      }

      return {
        ...u,
        companies: userMemberships.map((m: any) => ({
          company_id: m.company_id,
          company_name: companiesById.get(m.company_id)?.name || "Unknown",
          company_code: companiesById.get(m.company_id)?.code || "UNK",
          role_in_company: m.role_in_co,
          is_active: m.is_active,
          origin: "DIRECT",
          modules: { banks: "READ", treasury: "READ", payments: "READ", risks: "NONE", config: "NONE" },
          exceptions: 0
        }))
      };
    });

    console.log(`[API][USERS][GET] Successfully composed ${mappedUsers?.length || 0} user matrices.`);

    return NextResponse.json({ success: true, data: mappedUsers ?? [] });

  } catch (error: any) {
    console.error("[API][USERS][GET] Critical failure:", error.message);
    return NextResponse.json({ success: false, error: toErrorMessage(error) }, { status: 500 });
  }
}

/**
 * POST: Create a new user (Auth + Profile)
 */
export async function POST(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);

    const creationGuard = guardPermission(userAuth, "users", "users.create");
    if (creationGuard) {
      console.warn("[API][USERS][POST] Forbidden attempt by", userAuth?.email);
      await logAudit({
        actor_user_id: userAuth.id,
        action: "USER_CREATE",
        message: "Intento fallido de creación de usuario por falta de privilegios (users.create).",
        type: "SECURITY",
        result: "DENIED"
      });
      return creationGuard;
    }

    const body = (await req.json()) as RequestBody;
    const email = normalizeEmail(body.email);
    const username = normalizeText(body.username);
    const fullName = normalizeText(body.full_name);
    const role = normalizeText(body.role, "Operador");
    const department = normalizeText(body.department, "Tesorería");
    const manualPassword = body.manual_password?.trim();

    if (!email || !fullName) {
      return NextResponse.json({ success: false, error: "El Nombre y el Email son obligatorios." }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ success: false, error: "El formato del email no es válido." }, { status: 400 });
    }

    const adminClient = getSupabaseAdmin();
    const { tenantId, supabase: tenantClient } = await getTenantClientFromRequest(req);
    if (!tenantId || !tenantClient) return tenantRequiredResponse();

    // -------------------------------------------------------------
    // DEV BYPASS FAST PATH: Simulate User Creation in offline sandbox
    // -------------------------------------------------------------
    if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
      console.warn("⚠️ [USERS API] INJECTING DEV BYPASS FOR USER CREATION ⚠️");
      const tempPassword = manualPassword || buildTempPassword();
      const newAuthId = "mock-uuid-" + Math.random().toString(36).substring(2, 10);
      
      const mockUserData = {
        id: newAuthId,
        email,
        full_name: fullName,
        role,
        security_level: roleToSecurityLevel(role),
        status: "active",
        is_active: true,
        metadata: {
          department,
          username: username || email.split('@')[0],
          created_by: userAuth.id,
          created_at: new Date().toISOString()
        }
      };

      return NextResponse.json({
        success: true,
        data: mockUserData,
        temp_password: tempPassword,
        message: "Usuario local creado correctamente (Bypass)."
      });
    }
    // -------------------------------------------------------------

    // 1. Check if user already exists in auth.users
    const { data: usersData, error: listError } = await adminClient.auth.admin.listUsers();
    const authUsers = (usersData?.users || []) as Array<{ email?: string | null }>;
    const alreadyExistsInAuth = authUsers.some(u => u.email?.toLowerCase() === email);
    if (alreadyExistsInAuth) {
      return NextResponse.json({ success: false, error: "Este email ya está registrado en el sistema de autenticación." }, { status: 409 });
    }

    // 2. Check if user already exists in eth_users (in Tenant)
    const { data: existingProfile } = await tenantClient
      .from("eth_users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json({ success: false, error: "Ya existe un perfil con este email." }, { status: 409 });
    }

    // 3. Create Auth User (in Master)
    const tempPassword = manualPassword || buildTempPassword();
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
      user_metadata: { 
        full_name: fullName, 
        username: username || email.split('@')[0],
        department, 
        role, 
        origin: "governance", 
        force_password_change: !manualPassword 
      }
    });

    if (authError) {
      console.error("[API][USERS][POST] Auth failure:", authError.message);
      return NextResponse.json({ success: false, error: "Error de Autenticación: " + authError.message }, { status: 500 });
    }

    const newAuthId = authData.user?.id;
    if (!newAuthId) throw new Error("Auth user created but ID is missing.");

    // 4. Create eth_users record (in Tenant)
    const securityLevel = roleToSecurityLevel(role);
    const { data: userData, error: userError } = await tenantClient
      .from("eth_users")
      .insert({
        id: newAuthId, 
        supabase_user_id: newAuthId, 
        email,
        full_name: fullName,
        role,
        security_level: securityLevel,
        status: "active", // FIXED: DB expects lowercase 'active'
        is_active: true,
        metadata: { 
            department, 
            username: username || email.split('@')[0],
            created_by: userAuth.id, 
            created_at: new Date().toISOString() 
        }
      })
      .select()
      .single();

    if (userError) {
      console.error("[API][USERS][POST] DB Profile Link failure:", userError.message);
      await adminClient.auth.admin.deleteUser(newAuthId);
      return NextResponse.json({ success: false, error: "Error de Base de Datos: " + userError.message }, { status: 500 });
    }

    try {
        const companyId = body.company_id || userAuth.allowedCompanyIds?.[0];
        if (companyId) {
            await tenantClient.from("eth_user_companies").upsert({
                user_id: newAuthId,
                company_id: companyId,
                role_in_co: role.toLowerCase().includes("admin") ? "admin" : "operator",
                is_active: true,
                status: "ACTIVE"
            }, { onConflict: 'user_id,company_id' });
        }
    } catch ( nexusError ) {
        console.warn("[API][USERS][POST] Non-critical Nexus warning:", nexusError);
    }

    await logAudit({
      actor_user_id: userAuth.id,
      target_user_id: newAuthId,
      action: "USER_CREATE",
      message: `Usuario creado: ${fullName} (${email})`,
      type: "ADMIN",
      result: "SUCCESS"
    });

    return NextResponse.json({
      success: true,
      data: userData,
      temp_password: tempPassword,
      message: "Usuario creado correctamente."
    });

  } catch (error: any) {
    console.error("[API][USERS][POST] UNHANDLED CRITICAL EXCEPTION:", error.message);
    return NextResponse.json({ success: false, error: "Excepción crítica: " + error.message }, { status: 500 });
  }
}

/**
 * PATCH: Update user profile
 */
export async function PATCH(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const updateGuard = guardPermission(userAuth, "admin", "users.manage");
    if (updateGuard) return updateGuard;

    const body = await req.json();
    const { id, full_name, role, department, status, security_level } = body;

    if (!id) {
       return NextResponse.json({ success: false, error: "ID de usuario requerido." }, { status: 400 });
    }

    const adminClient = getSupabaseAdmin();
    const { tenantId, supabase: tenantClient } = await getTenantClientFromRequest(req);
    if (!tenantId || !tenantClient) return tenantRequiredResponse();
    
    // Hardening: Fetch target security level to prevent illegal modifications
    const { data: targetUser } = await tenantClient
      .from("eth_users")
      .select("security_level, full_name")
      .eq("id", id)
      .maybeSingle();

    if (targetUser && targetUser.security_level > userAuth.security_level) {
       await logAudit({
         actor_user_id: userAuth.id,
         target_user_id: id,
         action: "USER_UPDATE",
         message: `Intento de modificar usuario con mayor nivel de seguridad (${targetUser.full_name})`,
         type: "SECURITY",
         result: "DENIED"
       });
       return NextResponse.json({ success: false, error: "No puedes modificar un usuario con nivel de seguridad superior al tuyo." }, { status: 403 });
    }

    // Update eth_users profile (in Tenant)
    const { data: updated, error: updateError } = await tenantClient
      .from("eth_users")
      .update({
        full_name,
        role,
        status: status?.toLowerCase() || 'active',
        is_active: (status?.toLowerCase() === 'active' || !status),
        security_level: security_level || 1,
        department: department || null,
        metadata: {
            updated_by: userAuth.id,
            updated_at: new Date().toISOString(),
            department_edited: !!department
        }
      })
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
       console.error("[API][USERS][PATCH] DB error:", updateError.message);
       throw updateError;
    }

    // Optionally update Auth Metadata too (in Master)
    await adminClient.auth.admin.updateUserById(id, {
        user_metadata: {
            full_name,
            role,
            department
        }
    });

    await logAudit({
        actor_user_id: userAuth.id,
        target_user_id: id,
        action: "USER_UPDATE",
        message: `Perfil actualizado: ${full_name || updated.full_name}`,
        type: "ADMIN",
        result: "SUCCESS"
    });

    return NextResponse.json({ success: true, data: updated });

  } catch (error: any) {
    console.error("[API][USERS][PATCH] failure:", error.message);
    return NextResponse.json({ success: false, error: toErrorMessage(error) }, { status: 500 });
  }
}

/**
 * DELETE: Revoke access and remove user
 */
export async function DELETE(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req);
    const deleteGuard = guardPermission(userAuth, "admin", "users.manage");
    if (deleteGuard) return deleteGuard;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || id === userAuth.id) {
      return NextResponse.json({ success: false, error: "ID de objetivo no válido." }, { status: 400 });
    }

    const adminClient = getSupabaseAdmin();
    const { tenantId, supabase: tenantClient } = await getTenantClientFromRequest(req);
    if (!tenantId || !tenantClient) return tenantRequiredResponse();

    const { data: targetUser } = await tenantClient.from("eth_users").select("security_level").eq("id", id).maybeSingle();
    if (targetUser && targetUser.security_level > userAuth.security_level) {
        return NextResponse.json({ success: false, error: "Privilegios insuficientes para eliminar este rango." }, { status: 403 });
    }

    await tenantClient.from("eth_user_companies").delete().eq("user_id", id);
    await tenantClient.from("eth_users").delete().eq("id", id);
    const { error: authError } = await adminClient.auth.admin.deleteUser(id);
    if (authError && !authError.message.includes("not found")) throw authError;

    await logAudit({
        actor_user_id: userAuth.id,
        target_user_id: id,
        action: "USER_DELETE",
        message: "Usuario eliminado físicamente.",
        type: "CRITICAL",
        result: "SUCCESS"
    });

    return NextResponse.json({ success: true, message: "Acceso revocado con éxito." });
  } catch (error: any) {
    console.error("[API][USERS][DELETE] Decommission failure:", error.message);
    return NextResponse.json({ success: false, error: toErrorMessage(error) }, { status: 500 });
  }
}
