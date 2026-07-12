# Auditoría Multitenant y BYOD

## Análisis de Aislamiento
LyntraTab utiliza una arquitectura robusta de multi-tenancy usando un modelo Híbrido/BYOD.

### Origen del Tenant
- El tenant se determina dinámicamente mediante el host, cookies de sesión (`tenantId`, `company_id`) o cabeceras, gracias al sistema implementado en `src/lib/tenant.ts`.
- La función `resolveTenant` hace una búsqueda en la Master DB de Supabase. 

### Aislamiento de Credenciales (BYOD)
- **Cifrado Fuerte:** Las credenciales del tenant (`supabaseUrl`, `anonKey`, `serviceKey`) residen de forma cifrada en la base de datos Maestra.
- **Descifrado en Servidor:** Se utiliza una clave maestra de entorno `LYNTRA_ENCRYPTION_KEY` para descifrar en tiempo de ejecución las credenciales mediante la librería estándar Web Crypto API en el servidor (`crypto.ts`). **Nunca se exponen al navegador.**

### Control de Consultas Prisma y Supabase (RLS)
- **Supabase SSR:** Cada llamada del servidor crea un `tenantClient` instanciado al vuelo. Esto aísla por completo las sesiones de base de datos a nivel SDK.
- **Políticas RLS:** Se audita que las consultas sobre Supabase incluyen RLS para el ID de la Empresa (`company_id`).
- **Prisma:** Para scripts internos se usa Prisma pero se recomienda añadir `where: { company_id: companyId }` explícitamente en todas las queries de Prisma que operen a nivel de módulo para evitar filtraciones de tenant.

| Recurso | Tabla o endpoint | Filtro tenant | Validación servidor | Riesgo | Acción |
|---------|------------------|---------------|---------------------|--------|--------|
| API Tesorería | `/api/operativa/*` | `company_id` | Sí (Server-Side) | Bajo | Confirmado seguro |
| Tablero Kanban | `kanban_boards` | `company_id` | Sí (RLS y Prisma) | Bajo | Confirmado seguro |

## Riesgos y Recomendaciones
- **BYOD Credentials en Logs:** Asegurar que ningún log en consola imprima el `tenantClient` completo.
- Se ha detectado un bypass local (`KANBAN_DEV_BYPASS`) en `rbac.ts` que inyecta un superadmin local en entornos de desarrollo sin red. Esto es **completamente ignorado** en entornos productivos mediante las variables de entorno.
