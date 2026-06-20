// src/hooks/usePermissions.ts — VERSIÓN FINAL UNIFICADA
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { PermissionKey } from '@/lib/permissions';

export type { PermissionKey };

export function usePermissions() {
    const { user, permissions } = useAuth();

    // ─── Guard: sin usuario, sin permisos ───
    if (!user) {
        return {
            can: () => false,
            hasPermission: () => false,
            hasAnyPermission: () => false,
            hasAllPermissions: () => false,
            isSuperAdmin: false,
        };
    }

    const isSuperAdmin = !!user.is_super_admin;

    // ─── Métodos ───────────────────────────
    const hasPermission = (permission: PermissionKey): boolean => {
        if (isSuperAdmin) return true;
        return !!permissions?.[permission];
    };

    const hasAnyPermission = (list: PermissionKey[]): boolean => {
        if (isSuperAdmin) return true;
        return list.some(p => !!permissions?.[p]);
    };

    const hasAllPermissions = (list: PermissionKey[]): boolean => {
        if (isSuperAdmin) return true;
        return list.every(p => !!permissions?.[p]);
    };

    // ✅ Alias "can" para compatibilidad con código legacy que usaba use-permissions.ts
    const can = hasPermission;

    return {
        can,               // alias legacy
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        isSuperAdmin,
    };
}