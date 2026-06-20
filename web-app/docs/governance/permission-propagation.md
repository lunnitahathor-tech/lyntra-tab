# Lyntra OS Governance: Permission Propagation Guide

## Overview

As of Phase 7, Lyntra OS has transitioned to a unified **Role-Based Access Control (RBAC)** system. All access checks—across the UI, Navigation, API, and Server Actions—must consume the centralized permissions matrix instead of legacy hardcoded role or security level checks.

## Single Source of Truth

The permissions are governed by the following tables:
1. `eth_permissions`: Catalog of all allowed actions.
2. `eth_role_permissions`: Mapping of roles to permissions.
3. `eth_user_permission_overrides`: Specific user-level exceptions (ALLOW/DENY).

## How to Check Permissions

### 1. Backend (API Routes & Server Actions)

Use the `guardPermission` or `hasPermission` helpers from `@/lib/rbac`.

```typescript
import { requireAuth, guardPermission } from "@/lib/rbac";

export async function POST(req: Request) {
    const user = await requireAuth(req);
    
    // Returns a 403 response if permission is missing
    const guard = guardPermission(user, "treasury", "treasury.manage");
    if (guard) return guard;
    
    // Proceed with logic...
}
```

### 2. Frontend (Client Components)

Use the `hasPermission` helper from `@/lib/rbac-client` (safe for browser) or the `PermissionGuard` component.

```tsx
import { PermissionGuard } from "@/shared/ui/guards/PermissionGuard";

export default function MyPage() {
    return (
        <PermissionGuard module="treasury" action="treasury.view">
            <TreasuryContent />
        </PermissionGuard>
    );
}
```

### 3. Sidebar Navigation

Navigation items in `src/shared/layout/enterprise/Sidebar.tsx` now support a `permission` configuration:

```typescript
{ 
    label: "Usuarios", 
    href: "/gobierno-maestros/users", 
    permission: { module: "users", action: "users.view" } 
}
```

## Security Level vs. Permissions

- **Security Level (1-9)**: Used for hierarchical protection (e.g., "You cannot delete a user with a higher level than yours").
- **Permissions (module.action)**: Used for functional access (e.g., "Can you view the treasury module?").

**Rule**: Always check for the specific permission first. Only use security levels for range-of-authority validations.

## Audit Logging

Every security-sensitive action must be logged using `logAudit`:

```typescript
await logAudit({
    actor_user_id: user.id,
    action: "USER_CREATE",
    message: "New user created successfully",
    type: "ADMIN",
    result: "SUCCESS"
});
```

---
*Lyntra Governance Module - Enterprise Security Standards v2.0*
