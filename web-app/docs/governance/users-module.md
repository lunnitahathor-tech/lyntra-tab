# Módulo de Gobierno & Maestros - Gestión de Usuarios

Este documento describe la arquitectura técnica, flujos de datos y políticas de seguridad implementadas en el módulo de usuarios de Lyntra OS.

## 1. Arquitectura del Módulo

El módulo sigue una arquitectura desacoplada donde el frontend gestiona el estado de la UI y el backend se encarga de la orquestación entre Supabase Auth y las tablas de negocio.

### Componentes Principales
- **`UsersGovernancePage`**: Vista maestra que actúa como orquestador de la lista de identidades y filtros.
- **`UserDetailPanel`**: Panel lateral de alta densidad para la gestión profunda del perfil.
- **`UserAuditTab`**: Consola de trazabilidad inmutable.
- **`UserCompaniesTab`**: Gestor de vinculación con nodos (sociedades).

### APIs Involucradas
- `GET /api/users`: Sincronización de la matriz de identidades completa.
- `POST /api/users`: Flujo de aprovisionamiento (Auth + Profile + Link inicial).
- `PATCH /api/users`: Actualización atómica de atributos y estados de activación.
- `DELETE /api/users`: Revocación física de acceso (con política de advertencia).
- `/api/users/companies`: Gestión relacional de sociedades vinculadas.
- `/api/users/auth-actions`: Triggers de seguridad (Reset/Invite).
- `/api/governance/audit`: Consulta de logs de actividad administrativa.

## 2. Flujos de Datos Críticos

### Aprovisionamiento (Alta)
1. Se valida la integridad del payload en el backend.
2. Se verifica la no existencia previa en Auth y en `eth_users`.
3. Se crea la cuenta en **Supabase Auth**.
4. Se crea el registro en `eth_users`.
5. **Rollback**: Si falla la creación del perfil, se elimina la cuenta de Auth para evitar inconsistencias.
6. Se genera un registro de auditoría `USER_CREATE`.

### Activación / Desactivación
- Se utiliza el campo `status` ('active' | 'blocked') y el flag `is_active`.
- Una desactivación bloquea inmediatamente el acceso vía Supabase Auth mediante el campo `banned_until`.

### Gestión de Sociedades
- Los usuarios se vinculan a empresas mediante la tabla `eth_user_companies`.
- Esto permite permisos granulares por nodo (en fases futuras).

## 3. Seguridad y RBAC

### Endurecimiento (Hardening)
- **Protección de Rango**: Un administrador no puede editar, bloquear ni eliminar a un usuario con un `security_level` superior al suyo.
- **Bypass Protegido**: Se han eliminado los "bypasses" de entorno de desarrollo en `rbac.ts`. Los permisos ahora dependen estrictamente de los campos reales de la DB.
- **Auditoría Inmutable**: Toda acción administrativa sensible (`POST`, `PATCH`, `DELETE`) genera un log en `eth_activity_log` con el resultado (`SUCCESS` | `DENIED`).

## 4. Tablas Implicadas
- `auth.users`: Identidad gestionada por Supabase.
- `eth_users`: Perfil enriquecido de negocio (rol, departamento, nivel de seguridad).
- `eth_user_companies`: Relación muchos-a-muchos con sociedades.
- `eth_activity_log`: Logs de auditoría y notificaciones.
- `eth_roles` y `eth_departments`: Catálogos maestros.

## 5. Limitaciones Conocidas
- La gestión de permisos granulares por módulo (Banks, Payments, etc.) es actualmente visual y requiere conexión a `eth_role_permissions` en la siguiente fase evolutiva.
- El filtrado masivo por permisos efectivos está en el backlog.
