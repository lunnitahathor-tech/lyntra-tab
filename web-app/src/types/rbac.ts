/**
 * LYNTRA OS — Tipos de Control de Acceso (RBAC)
 * ====================================================
 * Cubre: Roles, Permisos, Matriz y Auditoría (BLOQUE C)
 * 
 * Aligned with:
 *   - supabase/migrations/35_user_governance_bloque_c.sql
 * Created: 2026-03-28 | BLOQUE C
 */

// ─────────────────────────────────────────────────────────────────────────────
// ROLES Y PERMISOS (Catálogos)
// ─────────────────────────────────────────────────────────────────────────────

/** Ámbito de aplicación del rol */
export type RoleScope = 'platform' | 'company' | 'module';

/**
 * LyntraRole — Representación del catálogo eth_roles
 */
export interface LyntraRole {
    id: string;
    code: string;           // Ej: 'company_admin', 'platform_super_admin'
    name: string;
    description?: string | null;
    scope: RoleScope;
    is_system: boolean;     // Indica si es un rol base inamovible
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * LyntraPermission — Representación del catálogo eth_permissions
 */
export interface LyntraPermission {
    id: string;
    module: string;         // Ej: 'users', 'treasury'
    action_key: string;     // Ej: 'view', 'edit', 'approve' (action original -> action_key)
    description?: string | null;
    min_sec_level: number;  // Nivel de seguridad mínimo (1-9)
    is_critical: boolean;   // Indica si requiere auditoría reforzada
    created_at: string;
    updated_at: string;
}

/**
 * Permiso asimilado en una sesión o membership
 */
export interface EffectivePermission {
    permission_id: string;
    module: string;
    action_key: string;
    granted: boolean;       // True por role_permission, false por override 'deny'
    origin: 'role' | 'override';
}

// ─────────────────────────────────────────────────────────────────────────────
// OVERRIDES (Excepciones individuales)
// ─────────────────────────────────────────────────────────────────────────────

/** Efecto de una excepción de permiso */
export type PermissionEffect = 'allow' | 'deny';

/**
 * LyntraPermissionOverride — Excepción directa por usuario
 */
export interface LyntraPermissionOverride {
    id: string;
    user_id: string;
    company_id?: string | null; // NULL = global exception
    permission_id: string;
    effect: PermissionEffect;
    reason: string;
    created_at: string;
    created_by?: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// AUDITORÍA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * LyntraAuditLog — Registro de trazabilidad eth_user_audit_logs
 */
export interface LyntraAuditLog {
    id: string;
    actor_user_id?: string | null;
    target_user_id?: string | null;
    company_id?: string | null;
    action: string;             // Ej: 'CREATE_USER', 'APPROVE_PAYMENT'
    entity_type: string;        // Ej: 'eth_users', 'treasury_transaction'
    entity_id?: string | null;
    before_json?: Record<string, any> | null;
    after_json?: Record<string, any> | null;
    ip_address?: string | null;
    user_agent?: string | null;
    created_at: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Filtra los permisos efectivos resolviendo overrides */
export function resolveEffectivePermissions(
    rolePermissions: EffectivePermission[],
    overrides: LyntraPermissionOverride[]
): EffectivePermission[] {
    // 1. Iniciar con los de los roles
    const result = [...rolePermissions];

    // 2. Aplicar overrides (ganan siempre sobre el rol)
    overrides.forEach(ov => {
        const index = result.findIndex(p => p.permission_id === ov.permission_id);
        if (index >= 0) {
            result[index].granted = ov.effect === 'allow';
            result[index].origin = 'override';
        } else if (ov.effect === 'allow') {
            // Nota: El motor cargará el detalle (module, action_key) del catálogo
        }
    });

    return result;
}
