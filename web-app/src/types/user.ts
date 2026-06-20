/**
 * LYNTRA OS — Tipos Canónicos de Usuario (FASE 1 — BLOQUE A)
 * ===========================================================
 * Source of truth: tabla public.eth_users (post-migración 33)
 *
 * Este archivo NO reemplaza los tipos existentes en index.ts, foundation.ts o iam.ts.
 * Esos tipos coexisten por compatibilidad hasta que se migren en BLOQUE B.
 *
 * LyntraUser representa el modelo objetivo completo después de FASE 1.
 * Aligned with: supabase/migrations/33_eth_users_profile_base_consolidation.sql
 * Created: 2026-03-28 | BLOQUE A — Chat: USUARIOS
 */

// ── STATUS CONTROLADO ──────────────────────────────────────────────────────────
/**
 * Valores controlados del campo `status` en eth_users.
 * Lógica:
 *   - 'invited':  usuario creado pero sin primer login
 *   - 'active':   usuario activo y operacional
 *   - 'blocked':  acceso suspendido temporalmente (no borrar)
 *   - 'archived': usuario desactivado permanentemente (soft-delete)
 */
export type LyntraUserStatus = 'invited' | 'active' | 'blocked' | 'archived';

// ── TIPO CANÓNICO BASE ─────────────────────────────────────────────────────────
/**
 * LyntraUser — Interfaz canónica que refleja eth_users post-FASE 1.
 *
 * COMPATIBILIDAD RETROACTIVA:
 * - `is_active` se mantiene junto a `status` para no romper AuthContext
 * - `preferences` JSONB se mantiene junto a `preferred_language` y `accent_color`
 * - `metadata` se mantiene junto a `department` (columna nueva)
 * - `full_name` se mantiene junto a `first_name` / `last_name`
 * - `security_level` se mantiene junto a `is_super_admin` (columna nueva)
 */
export interface LyntraUser {
    // ── Identidad ──────────────────────────────────────────────────────
    id: string;                                    // PK: UUID
    supabase_user_id: string | null;               // FK lógica → auth.users(id)
    email: string;                                 // Unique NOT NULL

    // ── Nombre (FASE 1 añade first/last; full_name existente) ──────────
    first_name: string | null;                     // NUEVO en FASE 1
    last_name: string | null;                      // NUEVO en FASE 1
    full_name: string | null;                      // Existente — alias derivado

    // ── Contacto ───────────────────────────────────────────────────────
    phone?: string | null;                         // NUEVO en FASE 1

    // ── Avatar y Color (columnas reales) ───────────────────────────────
    avatar_url: string | null;                     // Existente — URL de imagen
    accent_color?: string | null;                  // NUEVO en FASE 1 como columna raíz

    // ── Preferencias ───────────────────────────────────────────────────
    preferred_language: string;                    // NUEVO en FASE 1 (default: 'es')
    timezone: string;                              // NUEVO en FASE 1 (default: 'Europe/Madrid')

    // JSONB legacy — se mantiene para compatibilidad (contiene accent_color, theme)
    preferences?: {
        theme?: 'light' | 'dark' | 'system';
        accent_color?: string;                     // Duplicado → migrar en BLOQUE B
        preferred_language?: string;               // Duplicado → migrar en BLOQUE B
        [key: string]: unknown;
    } | null;

    // JSONB legacy — se mantiene para compatibilidad (contiene department, avatar_id)
    metadata?: Record<string, unknown> | null;

    // ── Estado ─────────────────────────────────────────────────────────
    status: LyntraUserStatus;                      // NUEVO en FASE 1 como columna
    is_active: boolean;                            // Existente — compatible con status

    // ── Roles y Seguridad ──────────────────────────────────────────────
    security_level: number;                        // Existente — 1 a 9
    is_super_admin: boolean;                       // NUEVO en FASE 1 (sincronizado desde security_level >= 9)
    role: string | null;                           // Existente — texto libre (label display)

    // ── Organización ───────────────────────────────────────────────────
    department?: string | null;                    // NUEVO en FASE 1 como columna

    // ── Auditoría ──────────────────────────────────────────────────────
    last_login_at?: string | null;                 // NUEVO en FASE 1
    created_at: string;                            // Existente
    updated_at: string;                            // Existente (auto-updated por trigger)
    created_by?: string | null;                    // NUEVO en FASE 1 — UUID del creador
    updated_by?: string | null;                    // NUEVO en FASE 1 — UUID del último editor
}

// ── CAMPOS LEGACY ──────────────────────────────────────────────────────────────
/**
 * Campos que existen en el código actual pero no en la BD canónica.
 * Se mantienen temporalmente para compatibilidad.
 * Se eliminarán o migrarán en BLOQUE B.
 */
export type LyntraUserLegacy = {
    avatar_id?: string;            // Legacy: venía de metadata.avatar_id (usar avatar_url)
    settings_view_mode?: string;   // Legacy: en UserContext y API /user/me
    name?: string;                 // Legacy: alias de full_name usado en UserContext
    accent_color?: string;         // Legacy a nivel raíz del objeto User (venía de preferences)
};

/**
 * Tipo extendido que incluye campos canónicos + legacy.
 * Usar para componentes que aún leen campos legacy hasta BLOQUE B.
 */
export type LyntraUserFull = LyntraUser & LyntraUserLegacy;

// ── HELPERS DE ESTADO ──────────────────────────────────────────────────────────

/** Devuelve true si el usuario puede acceder al sistema */
export function isUserAccessible(user: Pick<LyntraUser, 'status' | 'is_active'>): boolean {
    return user.status === 'active' && user.is_active;
}

/** Devuelve true si el usuario tiene acceso de super-administrador */
export function isSystemSuperAdmin(user: Pick<LyntraUser, 'is_super_admin' | 'security_level'>): boolean {
    return user.is_super_admin || user.security_level >= 9;
}

/** Devuelve el nombre de display preferido */
export function getDisplayName(user: Pick<LyntraUser, 'full_name' | 'first_name' | 'last_name' | 'email'>): string {
    if (user.full_name) return user.full_name;
    if (user.first_name || user.last_name) {
        return [user.first_name, user.last_name].filter(Boolean).join(' ');
    }
    return user.email;
}

/** Devuelve las iniciales para cuando no hay avatar */
export function getUserInitials(user: Pick<LyntraUser, 'full_name' | 'first_name' | 'last_name' | 'email'>): string {
    if (user.first_name && user.last_name) {
        return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase();
    }
    if (user.full_name) {
        const parts = user.full_name.trim().split(' ');
        if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        return parts[0].substring(0, 2).toUpperCase();
    }
    return user.email.substring(0, 2).toUpperCase();
}

// ── TYPE GUARD ─────────────────────────────────────────────────────────────────
export function isLyntraUser(obj: unknown): obj is LyntraUser {
    return (
        typeof obj === 'object' &&
        obj !== null &&
        'id' in obj &&
        'email' in obj &&
        'security_level' in obj
    );
}
