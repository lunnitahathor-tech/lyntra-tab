import { NextRequest } from "next/server";
import { GNumber } from "@/lib/globals";
import { TreasuryUserSession } from "./types";
import { TreasurySessionContext, TreasuryPermissionSet } from "./contracts/session";
import { requireAuth } from "@/lib/rbac";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Extended interface for backward compatibility and strict context
 */
export interface TreasurySession extends TreasurySessionContext {
    userId: string | null;
    email: string | null;
    scopeMode: 'GLOBAL' | 'COMPANY';
    companyId: string | null;
    groupId: string | null;
    allowedCompanyIds: string[];
}

/* ── Empty session returned when no auth is present ── */
const EMPTY_USER: TreasuryUserSession = {
    userId: "",
    email: "",
    allowedCompanyIds: [],
    allowedGroupIds: [],
    roles: [],
    isSuperAdmin: false,
    securityLevel: 0
};

const EMPTY_PERMS: TreasuryPermissionSet = {
    canReadCompany: () => false,
    canWriteCompany: () => false,
    isAdmin: () => false
};

function emptySession(scopeMode: 'GLOBAL' | 'COMPANY', companyId: string | null): TreasurySession {
    return {
        userId: null,
        email: null,
        scopeMode,
        companyId,
        groupId: null,
        allowedCompanyIds: [],
        user: EMPTY_USER,
        permissions: EMPTY_PERMS
    };
}

/**
 * Reads session and scope using the hardened RBAC engine.
 *
 * Primary auth is delegated to `requireAuth()` which handles:
 * - Supabase SSR auth
 * - Authorization header (session_UUID format)
 * - Cookie-based identity (session_userid, session_email)
 * - NextAuth JWT
 *
 * Company scope is resolved from `eth_user_companies` + the
 * `company_id` httpOnly cookie set by `/api/set-scope`.
 */
export async function getTreasurySession(req: NextRequest): Promise<TreasurySession> {
    // Scope cookies
    let scopeMode = (req.cookies.get("scope_mode")?.value || "GLOBAL").toUpperCase() as 'GLOBAL' | 'COMPANY';
    if (!['GLOBAL', 'COMPANY'].includes(scopeMode)) {
        scopeMode = 'GLOBAL';
    }
    const companyIdCookie = req.cookies.get("company_id")?.value || null;

    // ── Delegate identity resolution to hardened RBAC engine ──
    const rbacUser = await requireAuth(req);

    if (!rbacUser) {
        return emptySession(scopeMode, companyIdCookie);
    }

    // ── Allowed companies come from RBAC (already resolved) ──
    let allowedCompanyIds = rbacUser.allowedCompanyIds;
    const isSuperAdmin = rbacUser.security_level >= 9;

    // ── Filter by scope mode ──
    let finalIds = allowedCompanyIds;
    if (scopeMode === 'COMPANY' && companyIdCookie) {
        if (allowedCompanyIds.includes(companyIdCookie)) {
            finalIds = [companyIdCookie];
        } else {
            finalIds = [];
        }
    }

    // ── Resolve groupId ──
    let groupId: string | null = null;
    const supabase = getSupabaseAdmin();
    if (finalIds.length > 0) {
        const { data: firstComp } = await supabase
            .from("eth_companies")
            .select("group_id")
            .eq("id", finalIds[0])
            .single();
        groupId = firstComp?.group_id || null;
    }

    // ── Roles (from DB) ──
    let roles: string[] = [];
    try {
        const { data: userRoles } = await supabase
            .from("eth_user_roles")
            .select("role_name")
            .eq("user_id", rbacUser.id);
        roles = (userRoles || []).map((r: any) => r.role_name);
    } catch {
        // Table may not exist yet — graceful fallback
    }

    // ── Construct TreasuryUserSession ──
    const treasuryUser: TreasuryUserSession = {
        userId: rbacUser.id,
        email: rbacUser.email || "",
        allowedCompanyIds: allowedCompanyIds,
        allowedGroupIds: groupId ? [groupId] : [],
        roles,
        isSuperAdmin,
        securityLevel: rbacUser.security_level
    };

    // ── Define permissions ──
    const permissions: TreasuryPermissionSet = {
        canReadCompany: (id: string) => isSuperAdmin || allowedCompanyIds.includes(id),
        canWriteCompany: (id: string) => isSuperAdmin || allowedCompanyIds.includes(id),
        isAdmin: () => isSuperAdmin || roles.includes('ADMIN')
    };

    return {
        userId: rbacUser.id,
        email: rbacUser.email || null,
        scopeMode,
        companyId: scopeMode === 'COMPANY' ? companyIdCookie : null,
        groupId: scopeMode === 'GLOBAL' ? groupId : null,
        allowedCompanyIds: finalIds,
        user: treasuryUser,
        permissions
    };
}
