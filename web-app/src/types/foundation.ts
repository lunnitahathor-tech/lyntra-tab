/**
 * LYNTRA OS — Frozen Foundation Contracts
 * ═══════════════════════════════════════
 * These types are canonical and MUST NOT be modified without a formal migration.
 * They represent the source of truth for all foundation entities.
 *
 * Aligned with: supabase/migrations/foundation/000_foundation.sql
 * Frozen:       Chat 2 — 2026-03-11
 */

// ═══════════════════════════════════════════════════════════════════════════════
// 1. MULTI-TENANT
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthGroup {
    id: string;
    name: string;
    description: string | null;
    base_currency: string;
    is_intercompany_enabled: boolean;
    is_active: boolean;
    metadata: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

export interface EthCompany {
    id: string;
    group_id: string | null;
    name: string;
    legal_name: string | null;
    company_code: string | null;
    code?: string | null;         // Compatibility alias
    display_name?: string | null;  // Compatibility alias
    is_active?: boolean | null;    // Compatibility alias
    logo_url?: string | null;      // Compatibility alias
    cif?: string | null;           // Compatibility alias
    tax_id: string | null;
    country: string | null;
    main_currency: string;
    status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
    metadata: Record<string, unknown>;
    created_at: string;
    updated_at: string;
    // Relations (optional, for includes)
    group?: EthGroup;
}

export type CompanyStatus = EthCompany['status'];

// ═══════════════════════════════════════════════════════════════════════════════
// 2. IAM: USERS
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthUser {
    id: string;
    supabase_user_id: string | null;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    security_level: number; // 1-9
    role: string | null;    // display role label
    is_active: boolean;
    preferences: UserPreferences;
    metadata: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'system';
    accent_color: string;
    preferred_language?: string;
    [key: string]: unknown;
}

/**
 * Security Level Semantics (frozen):
 * 1-2: Viewer      — read-only, basic modules
 * 3-4: Operator    — read + limited write
 * 5-6: Manager     — full CRUD + module admin
 * 7-8: Director    — cross-module governance + approvals
 *   9: SuperAdmin  — all companies, all actions, bypass RLS
 */
export type SecurityLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

// ═══════════════════════════════════════════════════════════════════════════════
// 3. MEMBERSHIPS
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthUserCompany {
    id: string;
    user_id: string;
    company_id: string;
    role_in_company: CompanyRole;
    is_active: boolean;
    created_at: string;
    // Relations
    user?: EthUser;
    company?: EthCompany;
}

export type CompanyRole = 'owner' | 'admin' | 'propietario' | 'manager' | 'operator' | 'viewer' | 'MEMBER';

export interface EthUserGroup {
    id: string;
    user_id: string;
    group_id: string;
    role_in_group: string;
    is_active: boolean;
    created_at: string;
    // Relations
    user?: EthUser;
    group?: EthGroup;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 4. ROLES & PERMISSIONS
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthRole {
    id: string;
    name: string;
    description: string | null;
    scope: RoleScope;
    security_level_required: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export type RoleScope = 'GLOBAL' | 'COMPANY';

export interface EthRolePermission {
    id: string;
    role_id: string;
    module: ModuleKey;
    action: PermissionAction;
    is_allowed: boolean;
    created_at: string;
}

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'audit' | 'admin';

export interface EthUserRole {
    id: string;
    user_id: string;
    role_id: string;
    company_id: string | null; // NULL = global assignment
    role_name: string | null;  // denormalized
    is_active: boolean;
    created_at: string;
    // Relations
    role?: EthRole;
}

export interface EthPermission {
    id: string;
    user_id: string;
    resource_key: string;     // module or module.sub
    can_view: boolean;
    can_create: boolean;
    can_edit: boolean;
    can_delete: boolean;
    enabled: boolean;
    origin: PermissionOrigin;
    created_at: string;
}

export type PermissionOrigin = 'DIRECT' | 'ROLE' | 'GROUP' | 'POLICY' | 'BYPASS';

// ═══════════════════════════════════════════════════════════════════════════════
// 5. AUDIT & ACTIVITY
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthAuditEvent {
    id: string;
    event_type: AuditEventType;
    severity: AuditSeverity;
    actor_user_id: string | null;
    company_id: string | null;
    group_id: string | null;
    action: string;
    entity_type: string | null;
    entity_id: string | null;
    module: ModuleKey | null;
    before_state: Record<string, unknown> | null;
    after_state: Record<string, unknown> | null;
    metadata: Record<string, unknown>;
    created_at: string;
}

export type AuditEventType = 'AUDIT' | 'ACTIVITY' | 'SYSTEM';
export type AuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

// ═══════════════════════════════════════════════════════════════════════════════
// 6. SETTINGS & FEATURE FLAGS
// ═══════════════════════════════════════════════════════════════════════════════

export interface EthSetting {
    id: string;
    scope_type: SettingScopeType;
    scope_id: string | null;
    key: string;
    value: unknown;
    description: string | null;
    is_sensitive: boolean;
    created_at: string;
    updated_at: string;
}

export type SettingScopeType = 'GLOBAL' | 'GROUP' | 'COMPANY' | 'MODULE' | 'USER';

export interface EthFeatureFlag {
    id: string;
    flag_key: string;
    description: string | null;
    is_enabled: boolean;
    rollout_pct: number;
    allowed_company_ids: string[] | null;
    allowed_user_ids: string[] | null;
    metadata: Record<string, unknown>;
    created_at: string;
    updated_at: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// 7. CANONICAL MODULE KEYS
// ═══════════════════════════════════════════════════════════════════════════════

export type ModuleKey =
    | 'dashboard'
    | 'treasury'
    | 'banks'
    | 'kanban'
    | 'settings'
    | 'reports'
    | 'masters'
    | 'chat'
    | 'brain'
    | 'calendar'
    | 'expenses'
    | 'projects'
    | 'ocr'
    | 'clients'
    | 'companies'
    | 'presupuestos'
    | 'requests'
    | 'suppliers'
    | 'cashflow'
    | 'risk'
    | 'notifications';

// ═══════════════════════════════════════════════════════════════════════════════
// 8. SCOPE CONTEXT (resolved at runtime)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * SecurityScope represents the resolved access context for a user session.
 * Used by requireAuth(), getTreasurySession(), and frontend AuthContext.
 */
export interface SecurityScope {
    userId: string;
    email: string;
    securityLevel: SecurityLevel;
    isSuperAdmin: boolean;
    scopeMode: 'GLOBAL' | 'COMPANY';
    activeCompanyId: string | null;
    activeGroupId: string | null;
    allowedCompanyIds: string[];
    allowedGroupIds: string[];
}
