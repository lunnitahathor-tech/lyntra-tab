# Matriz de Autorización (RBAC)

El modelo de Control de Acceso Basado en Roles (RBAC) de LyntraTab delega la gestión de roles a nivel de Base de Datos y los cruza de forma Server-Side.

## Sistema de Autorización
El sistema (verificado en `src/lib/rbac.ts`) compone el nivel de acceso basándose en:
1. Rol asignado en `eth_user_companies` (Membresía).
2. Rol base del perfil `eth_users`.
3. Tabla de permisos granulares (`eth_role_permissions`).
4. Sobrescrituras y exclusiones específicas del usuario (`eth_user_permission_overrides`).

## Niveles Globales y Gobernanza
El sistema expone "Powers" calculados estáticamente en sesión según el Security Level (0-9):
- **SuperAdmin** (Security >= 9): Tiene todo el acceso. `user.isSuperAdmin = true`.
- **Author/Approver/DeployOperator**: Roles de Gobernanza asignados dinámicamente según permisos o un Security Level >= 7.

## Matriz de Rutas y Permisos Críticos (Aprox)

| Rol | Ruta / Recurso | Leer | Crear | Editar | Eliminar | Administrar |
|-----|----------------|------|-------|--------|----------|-------------|
| SuperAdmin | Todas | ✅ | ✅ | ✅ | ✅ | ✅ |
| Governance | `/gobierno-maestros` | ✅ | ✅ | ✅ | ❌ | ❌ |
| Usuario Común | `/operativa/*` | ✅ | ✅ | ✅ | ❌ | ❌ |
| Solo Lectura | `/operativa/*` | ✅ | ❌ | ❌ | ❌ | ❌ |

## Evaluadores de Permisos
Las API están blindadas usando guardias funcionales:
- `guardPermission(user, module, action)`
- `guardCompanyAccess(user, companyId)`
- `guardGovernanceRole(user, role)`

No se permite la modificación de claims/roles desde el frontend cliente.
