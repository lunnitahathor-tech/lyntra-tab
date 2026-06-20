import { User } from "@/types";

/**
 * Frontend helper to check permissions from the user object.
 * Assumes the user object has a 'permissions' field populated by the API.
 */
export function hasPermission(user: any, module: string, action: string): boolean {
    if (!user) return false;
    
    // SuperAdmin bypass (Nivel 9)
    if (user.security_level >= 9 || user.isSuperAdmin) return true;
    
    const perms = user.permissions || {};
    const modulePerms = perms[module] || [];
    
    return modulePerms.includes(action);
}
