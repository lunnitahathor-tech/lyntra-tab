export type UserStatus = "ACTIVE" | "BLOCKED" | "INVITED" | "SUSPENDED";
export type MFAMethod = "TOTP" | "SMS" | "EMAIL" | "HARDWARE_KEY";
export type PermissionLevel = "NONE" | "READ" | "WRITE" | "APPROVE";
export type PermissionOrigin = "DIRECT" | "GROUP" | "POLICY" | "ROLE" | "BYPASS";

// ─── IAM USER ─────────────────────────────────────────────────────────────
export interface IAMUser {
    id: string;
    email: string;
    full_name: string | null;
    first_name?: string;
    last_name?: string;
    dni?: string;
    phone?: string;
    avatar_url: string | null;
    status: UserStatus | string;
    role: "SuperAdmin" | "Gestor" | "Operador" | "Auditor" | string;
    team: "Dirección" | "Tesorería" | "Riesgos" | "Compliance" | string | null;
    mfa_enabled: boolean;
    mfa_methods: MFAMethod[];
    last_login: string | null;
    last_login_ip: string | null;
    last_login_location: string | null;
    password_age_days: number;
    active_sessions: number;
    risk_score: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    security_level: number; // 1-8 (Level 9 removed)
    job_title?: string;
    accent_color?: string;
    companies?: CompanyPermission[];
    metadata?: any;
}

// ─── IAM ROLE (STRUCTURAL) ───────────────────────────────────────────────
export interface IAMRole {
    id: string;
    name: string;
    scope: "GLOBAL" | "COMPANY";
    description: string;
    default_modules: Record<string, PermissionLevel>;
    security_level_required: number;
}

// ─── COMPANY PERMISSIONS ──────────────────────────────────────────────────
export interface CompanyPermission {
    company_id: string;
    company_name: string;
    company_code: string;
    role_in_company: string;
    origin: PermissionOrigin;
    modules: {
        banks: PermissionLevel;
        treasury: PermissionLevel;
        payments: PermissionLevel;
        risks: PermissionLevel;
        config: PermissionLevel;
    };
    exceptions: number;
}

// ─── PERMISSION ENTRY (DETAILED) ─────────────────────────────────────────
export interface PermissionEntry {
    module: string;
    level: PermissionLevel;
    origin: PermissionOrigin;
    is_override: boolean;
    inherited_from?: string; // role/group/policy name
}

// ─── AUDIT EVENT ──────────────────────────────────────────────────────────
export interface AuditEvent {
    id: string;
    timestamp: string;
    action: string;
    module: string;
    severity: "INFO" | "WARNING" | "CRITICAL";
    details: string;
    ip: string;
}

// ─── AUDIT LOG (ADMIN/GOVERNANCE) ─────────────────────────────────────────
export interface AuditLog {
  id: string;
  title: string;
  message: string;
  type: string; // 'ADMIN' | 'SECURITY' | 'CRITICAL' | 'WARNING'
  created_at: string;
  user_id: string; // actor
  company_id?: string;
  meta: any; // { target_user_id, audit_result, etc }
}

// ─── ACTIVE SESSION ───────────────────────────────────────────────────────
export interface ActiveSession {
    id: string;
    device: string;
    browser: string;
    ip: string;
    location: string;
    started_at: string;
    is_current: boolean;
}

// ─── PERMISSION HIERARCHY ─────────────────────────────────────────────────
/**
 * PRIORIDAD DE PERMISOS (de mayor a menor):
 * 1. DIRECT override
 * 2. POLICY
 * 3. GROUP
 * 4. ROLE default
 *
 * Si un permiso existe en múltiples capas, gana el de mayor prioridad.
 */
export const PERMISSION_PRIORITY: Record<PermissionOrigin, number> = {
    BYPASS: 5,
    DIRECT: 4,
    POLICY: 3,
    GROUP: 2,
    ROLE: 1,
};

// ─── SECURITY HELPERS ─────────────────────────────────────────────────────
export function canEditUser(currentLevel: number, targetLevel: number): boolean {
    return currentLevel >= targetLevel;
}

export function canAssignSecurityLevel(currentLevel: number, targetLevel: number): boolean {
    return targetLevel <= currentLevel;
}

export function canGrantPermission(
    currentUserPermissions: Record<string, PermissionLevel>,
    module: string,
    level: PermissionLevel
): boolean {
    const levelMap: Record<PermissionLevel, number> = { NONE: 0, READ: 1, WRITE: 2, APPROVE: 3 };
    const currentLevel = levelMap[currentUserPermissions[module] || "NONE"];
    const requestedLevel = levelMap[level];
    return requestedLevel <= currentLevel;
}
