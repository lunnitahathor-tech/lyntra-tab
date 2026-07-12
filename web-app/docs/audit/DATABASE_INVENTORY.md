# Inventario de Base de Datos (Prisma)

A continuación se enlistan las tablas detectadas como principales, a partir del esquema `schema.prisma`.

## Tablas de Gestión
- `Company` (companies): Entidades principales (Tenants/Empresas).
- `User` (users): Usuarios registrados en la plataforma.
- `Membership` (memberships): Vinculación multi-tenant Usuario-Empresa.

## Tablas Operativas y de Dominio
- `BankAccount` / `BankMovement`: Núcleo de Tesorería.
- `BankEntity` / `BankContact`: Maestros de Bancos.
- `ForecastData`: Análisis de proyecciones.
- `Project` / `BusinessEntity`: Catálogos de gestión.

## Tablas de Kanban
- `KanbanBoard`
- `KanbanColumn`
- `KanbanCard`

## Tablas de Seguridad y Configuración
- `AuditLog`: Seguimiento de acciones (`change_set_id`).
- `ActiveSession` / `FailedLogin`: Auditoría de autenticación.
- `SystemError` / `SystemSetting`: Sistema.
- `Permission` / `UserPreferences`: Preferencias y permisos por recurso.
- Tablas maestras globales: `MasterCompany`, `MasterBank`, `MasterDepartment`, `MasterTaxRate`.

## Estado de RLS (Supabase)
Las tablas principales como `companies`, `users` y módulos operativos requieren políticas RLS habilitadas (`tenant_id` / `company_id`) para evitar la filtración de datos de extremo a extremo, aunque las validaciones Server-Side en `rbac.ts` refuerzan la seguridad del filtrado en origen de las peticiones.
