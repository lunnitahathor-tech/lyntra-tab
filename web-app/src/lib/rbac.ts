import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createClient as createSupabaseSSR } from "@/lib/supabase/server";
import { cookies } from "next/headers";

// --- Types ---

/** 
 * Map of permissions grouped by module. 
 * Example: { "treasury": ["view", "approve"], "users": ["view"] }
 */
export type PermissionsMap = Record<string, string[]>;

export type RBACUser = {
  id: string;
  email?: string | null;
  fullName?: string | null;
  role?: string | null;
  roleId?: string | null;
  allowedCompanyIds: string[];
  isSuperAdmin: boolean;
  security_level: number;
  company_id?: string;
  permissions: PermissionsMap; // Real permissions from Matriz
  powers?: {
    governance_roles?: string[];
  };
};

// --- RBAC Helpers: Responses ---

export function rbacUnauthorized(message = "Unauthorized") {
  return NextResponse.json(
    { error: message, code: "UNAUTHORIZED" },
    { status: 401 }
  );
}

export function rbacForbidden(message = "Forbidden") {
  return NextResponse.json(
    { error: message, code: "FORBIDDEN" },
    { status: 403 }
  );
}

export function rbacSuccess(data: any, message?: string) {
  return NextResponse.json({
    success: true,
    data,
    message,
  });
}

// --- Logic ---

export const getSupabaseAdmin = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase environment variables");
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
};

import { resolveTenant } from "@/lib/tenant";
import { getTenantClient } from "@/lib/supabase-tenant";
import { headers } from "next/headers";

/**
 * Resolves permissions for a user in a specific scope
 */
async function fetchUserPermissions(userId: string, companyId?: string | null, tenantClient?: any): Promise<PermissionsMap> {
    const supabase = tenantClient || getSupabaseAdmin();
    const permissions: PermissionsMap = {};

    try {
        // 1. Get the Membership role (Enterprise priority)
        let roleId: string | null = null;
        
        if (companyId && companyId !== "all") {
            const { data: membership } = await supabase
                .from("eth_user_companies")
                .select("role_id")
                .eq("user_id", userId)
                .eq("company_id", companyId)
                .eq("is_active", true)
                .in("status", ["active", "ACTIVE"])
                .maybeSingle();
            
            roleId = membership?.role_id;
        }

        // 2. Fallback to platform-wide role if no membership role found
        if (!roleId) {
            const { data: profile } = await supabase
                .from("eth_users")
                .select("role_id")
                .eq("id", userId)
                .maybeSingle();
            roleId = profile?.role_id;
        }

        if (!roleId) return {};

        // 3. Fetch Role Permissions Matrix
        const { data: rolePerms } = await supabase
            .from("eth_role_permissions")
            .select(`
                permission_id,
                permission:eth_permissions(module, action_key)
            `)
            .eq("role_id", roleId);

        // Map them
        rolePerms?.forEach((rp: any) => {
            if (!rp.permission) return;
            const { module, action_key } = rp.permission;
            if (!permissions[module]) permissions[module] = [];
            permissions[module].push(action_key);
        });

        // 4. Load Overrides (Specific Deny/Allow for this user)
        const { data: overrides } = await supabase
            .from("eth_user_permission_overrides")
            .select(`
                effect,
                permission:eth_permissions(module, action_key)
            `)
            .eq("user_id", userId)
            .or(`company_id.eq.${companyId},company_id.is.null`);

        overrides?.forEach((ov: any) => {
            if (!ov.permission) return;
            const { module, action_key } = ov.permission;
            if (ov.effect === 'deny') {
                if (permissions[module]) {
                    permissions[module] = permissions[module].filter(a => a !== action_key);
                }
            } else if (ov.effect === 'allow') {
                if (!permissions[module]) permissions[module] = [];
                if (!permissions[module].includes(action_key)) {
                    permissions[module].push(action_key);
                }
            }
        });

    } catch (err) {
        console.error("[RBAC] Permission resolution failed:", err);
    }

    return permissions;
}

export const getAuthenticatedUser = async (req?: Request | NextRequest): Promise<RBACUser | null> => {
    // -------------------------------------------------------------
    // DEV BYPASS FAST PATH: Avoid Supabase timeout in local offline sandbox
    // -------------------------------------------------------------
    if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
        console.warn("⚠️ [RBAC] INJECTING DEV BYPASS USER (Fast path) ⚠️");
        return {
            id: "dev-bypass-id",
            email: "dev@lyntra.com",
            fullName: "Local Developer",
            role: "Super Admin",
            isSuperAdmin: true,
            security_level: 9,
            allowedCompanyIds: ["all"],
            permissions: {},
            powers: { governance_roles: ["Author", "Approver", "DeployOperator"] }
        };
    }

    let sessionUser = null;
    try {
        const supabaseSSR = await createSupabaseSSR();
        const { data } = await supabaseSSR.auth.getUser();
        sessionUser = data?.user;
    } catch (e: any) {
        console.warn("[RBAC] auth.getUser() failed:", e.message);
    }
    
    if (!sessionUser) return null;
    
    const finalAuth = sessionUser;

    let requestObj = req;
    if (!requestObj) {
        const headersList = await headers();
        // Construimos un objeto Request falso solo para pasar los headers a resolveTenant
        requestObj = new Request('https://dummy.lyntra.com', { headers: headersList as any });
    }

    const tenantContext = await resolveTenant(requestObj);
    if (!tenantContext) {
        console.error("[RBAC] Could not resolve tenant context");
        return null;
    }

    const tenantClient = await getTenantClient(tenantContext);
    if (!tenantClient) {
        console.error("[RBAC] Could not initialize tenant client");
        return null;
    }

    const cookieStore = await cookies();
    const activeCompanyId = cookieStore.get("company_id")?.value;

    // Fetch Profile & Memberships in parallel using TENANT CLIENT
    const [profileRes, membershipsRes] = await Promise.all([
        tenantClient.from("eth_users").select("*").eq("id", finalAuth.id).maybeSingle(),
        tenantClient
            .from("eth_user_companies")
            .select("company_id")
            .eq("user_id", finalAuth.id)
            .eq("is_active", true)
            .in("status", ["active", "ACTIVE"])
    ]);

    const profile = profileRes.data;
    const allowedCompanyIds = membershipsRes.data?.map(m => m.company_id) || [];
    
    // Determine context company
    const contextCompanyId = (activeCompanyId && allowedCompanyIds.includes(activeCompanyId)) 
        ? activeCompanyId 
        : (allowedCompanyIds[0] || undefined);

    // Fetch Real permissions for this company context using TENANT CLIENT
    const permissions = await fetchUserPermissions(finalAuth.id, contextCompanyId, tenantClient);

    const isSuper = profile?.is_super_admin || profile?.security_level >= 9;
    const governanceRoles =
        isSuper || (profile?.security_level ?? 1) >= 7
            ? ["Author", "Approver", "DeployOperator"]
            : permissions.governance?.includes("governance.manage")
                ? ["Author", "Approver", "DeployOperator"]
                : permissions.governance?.includes("policies.approve")
                    ? ["Approver"]
                    : permissions.governance?.includes("policies.write")
                        ? ["Author"]
                        : [];

    return {
        id: finalAuth.id,
        email: finalAuth.email ?? null,
        fullName: profile?.full_name ?? null,
        role: profile?.role ?? null,
        roleId: profile?.role_id ?? null,
        allowedCompanyIds,
        isSuperAdmin: isSuper,
        security_level: profile?.security_level ?? 1,
        company_id: contextCompanyId,
        permissions,
        powers: {
            governance_roles: governanceRoles,
        },
    };
};

export const requireAuth = async (req?: Request | NextRequest): Promise<RBACUser> => {
    const user = await getAuthenticatedUser(req);
    if (!user) throw new Error("Unauthorized");
    return user;
};

/** High-level permission check */
export function hasPermission(user: RBACUser, module: string, action: string): boolean {
    if (user.isSuperAdmin) return true;
    return user.permissions[module]?.includes(action) ?? false;
}

/** Check access to multiple permissions (must have ALL) */
export function hasAllPermissions(user: RBACUser, requirements: { module: string, action: string }[]): boolean {
    if (user.isSuperAdmin) return true;
    return requirements.every(r => hasPermission(user, r.module, r.action));
}

/** Check access to companies */
export const hasCompanyAccess = (user: Pick<RBACUser, "isSuperAdmin" | "allowedCompanyIds">, companyId?: string | null) => {
    if (!companyId || companyId === "all" || user.isSuperAdmin) return true;
    return user.allowedCompanyIds.includes(companyId);
};

// --- GUARDS (API level) ---

export function guardPermission(user: RBACUser, module: string, action: string) {
    if (!hasPermission(user, module, action)) {
        return rbacForbidden(`Acceso denegado: Se requiere permiso '${module}.${action}'.`);
    }
    return null;
}

export function guardCompanyAccess(user: RBACUser, companyId?: string | null) {
    if (!hasCompanyAccess(user, companyId)) {
        return rbacForbidden("Acceso denegado a esta entidad financiera.");
    }
    return null;
}

export function guardGovernanceRole(user: RBACUser, role: "Author" | "Approver" | "DeployOperator") {
    if (user.isSuperAdmin || user.security_level >= 8) {
        return null;
    }

    const governanceRoles = user.powers?.governance_roles || [];
    if (governanceRoles.includes(role)) {
        return null;
    }

    return rbacForbidden(`Acceso denegado: Se requiere rol de gobernanza '${role}'.`);
}
