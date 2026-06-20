/**
 * LYNTRA OS — Tipos Organizativos (BLOQUE B — FASE 2)
 * ====================================================
 * Cubre: Memberships usuario-empresa, Departamentos, Multi-departamento
 *
 * NO modifica ni elimina tipos existentes (EthUserCompany, CompanyRole en foundation.ts)
 * Coexiste con tipos legacy hasta BLOQUE C.
 *
 * Aligned with:
 *   - supabase/migrations/34_org_structure_bloque_b.sql
 *   - supabase/migrations/foundation/000_foundation.sql (eth_user_companies)
 * Created: 2026-03-28 | BLOQUE B
 */

// ─────────────────────────────────────────────────────────────────────────────
// MEMBERSHIP USUARIO ↔ EMPRESA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Estado controlado de una membership.
 * Aligned con CHECK constraint en BD (migración 34):
 * 'active' | 'invited' | 'suspended' | 'left'
 */
export type MembershipStatus = 'active' | 'invited' | 'suspended' | 'left';

/**
 * Roles posibles dentro de una empresa.
 * Los valores 'owner', 'admin', 'propietario', 'manager', 'operator', 'viewer', 'MEMBER'
 * son el CHECK constraint existente en eth_user_companies (foundation.sql).
 * Se mantiene para compatibilidad.
 */
export type CompanyMembershipRole =
    | 'owner'
    | 'admin'
    | 'propietario'
    | 'manager'
    | 'operator'
    | 'viewer'
    | 'MEMBER';

/**
 * LyntraUserCompanyMembership — Tipo canónico de eth_user_companies (post-BLOQUE B)
 *
 * CAMPOS LEGACY PRESERVADOS:
 * - role_in_company: columna real en BD
 * - role_in_co: alias (disponible en VIEW eth_user_companies_v)
 * - is_active: columna original
 *
 * CAMPOS NUEVOS (migración 34):
 * - role_id, job_title, department_id, manager_user_id
 * - is_default, status, joined_at, left_at, updated_at
 */
export interface LyntraUserCompanyMembership {
    id: string;
    user_id: string;
    company_id: string;

    // Rol en empresa — texto controlado
    role_in_company: CompanyMembershipRole;
    role_in_co?: CompanyMembershipRole; // Alias legacy usado en código activo

    // Campos BLOQUE B (nuevos)
    role_id?: string | null;             // FK futura a eth_roles (BLOQUE C)
    job_title?: string | null;
    department_id?: string | null;        // Department principal en esta empresa
    manager_user_id?: string | null;      // Manager directo

    // Estado y ciclo de vida
    is_default: boolean;
    status: MembershipStatus;
    is_active: boolean;                   // Legacy — compatible con status

    // Temporales
    joined_at: string;
    left_at?: string | null;

    // Auditoría
    created_at: string;
    updated_at: string;

    // Relaciones expandidas opcionales (JOINs)
    user?: {
        id: string;
        full_name: string | null;
        email: string;
        avatar_url: string | null;
        security_level: number;
    };
    company?: {
        id: string;
        name: string;
        legal_name: string | null;
        status: string;
    };
    department?: LyntraDepartment;
}

// ─────────────────────────────────────────────────────────────────────────────
// DEPARTAMENTOS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * LyntraDepartment — Tipo canónico de eth_departments (nueva en BLOQUE B)
 *
 * Los departamentos son por empresa (company_id NOT NULL).
 * Soporte para jerarquía via parent_id (subdepartamentos futuros).
 */
export interface LyntraDepartment {
    id: string;
    company_id: string;
    parent_id?: string | null;  // Para jerarquía futura
    code: string;               // Ej: 'TES', 'CONT', 'RRHH'
    name: string;               // Ej: 'Tesorería', 'Contabilidad'
    description?: string | null;
    is_active: boolean;
    metadata?: Record<string, unknown> | null;
    created_at: string;
    updated_at: string;

    // Relaciones expandidas opcionales (JOINs)
    company?: {
        id: string;
        name: string;
    };
    children?: LyntraDepartment[];  // Sub-departamentos
}

// ─────────────────────────────────────────────────────────────────────────────
// MULTI-DEPARTAMENTO
// ─────────────────────────────────────────────────────────────────────────────

/**
 * LyntraUserDeptMembership — Tipo canónico de eth_user_dept_memberships (nueva en BLOQUE B)
 *
 * Permite que un usuario pertenezca a varios departamentos en una misma empresa.
 * is_primary = true identifica el departamento principal de display.
 */
export interface LyntraUserDeptMembership {
    id: string;
    user_id: string;
    company_id: string;
    department_id: string;
    is_primary: boolean;
    created_at: string;

    // Relaciones expandidas opcionales (JOINs)
    department?: LyntraDepartment;
}

// ─────────────────────────────────────────────────────────────────────────────
// CATÁLOGO BASE (seed)
// ─────────────────────────────────────────────────────────────────────────────

/** Catálogo de departamentos base — refleja el seed de migración 34 */
export const DEPARTMENT_CATALOG = [
    { code: 'DIR',  name: 'Dirección' },
    { code: 'ADM',  name: 'Administración' },
    { code: 'TES',  name: 'Tesorería' },
    { code: 'CONT', name: 'Contabilidad' },
    { code: 'FISC', name: 'Fiscalidad' },
    { code: 'AUD',  name: 'Auditoría' },
    { code: 'OPS',  name: 'Operaciones' },
    { code: 'COMP', name: 'Compras' },
    { code: 'RRHH', name: 'Recursos Humanos' },
    { code: 'DFIN', name: 'Dirección Financiera' },
] as const;

export type DepartmentCode = typeof DEPARTMENT_CATALOG[number]['code'];

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS COMPUESTOS — USUARIO CON ORGANIZACIÓN
// ─────────────────────────────────────────────────────────────────────────────

/**
 * UserWithOrg — Usuario resuelto con sus datos organizativos.
 * Para pantallas de perfil, ficha de usuario, administración.
 */
export interface UserWithOrg {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    accent_color?: string | null;
    security_level: number;
    is_super_admin: boolean;
    status: 'invited' | 'active' | 'blocked' | 'archived';

    // Empresa activa / por defecto
    defaultCompany?: {
        id: string;
        name: string;
        role_in_company: CompanyMembershipRole;
        job_title?: string | null;
        department?: LyntraDepartment | null;
    };

    // Todas las memberships activas
    memberships?: LyntraUserCompanyMembership[];

    // Todos los departamentos (multi-empresa)
    departments?: LyntraUserDeptMembership[];
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/** Devuelve el nombre de rol localizado para display */
export function getRoleDisplayName(role: CompanyMembershipRole | string): string {
    const map: Record<string, string> = {
        owner: 'Propietario',
        propietario: 'Propietario',
        admin: 'Administrador',
        manager: 'Responsable',
        operator: 'Operador',
        viewer: 'Visor',
        MEMBER: 'Miembro',
    };
    return map[role] ?? role;
}

/** Devuelve la membership por defecto de un usuario */
export function getDefaultMembership(
    memberships: LyntraUserCompanyMembership[]
): LyntraUserCompanyMembership | undefined {
    return memberships.find((m) => m.is_default && m.status === 'active')
        ?? memberships.find((m) => m.status === 'active');
}

/** Devuelve el departamento principal de un usuario en una empresa */
export function getPrimaryDepartment(
    deptMemberships: LyntraUserDeptMembership[]
): LyntraUserDeptMembership | undefined {
    return deptMemberships.find((d) => d.is_primary)
        ?? deptMemberships[0];
}

/** Type guard */
export function isActiveMembership(m: LyntraUserCompanyMembership): boolean {
    return m.status === 'active' && m.is_active;
}
