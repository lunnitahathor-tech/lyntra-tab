# Auditoría del Sistema LyntraTab

## Resumen Ejecutivo
La plataforma LyntraTab (App de Tesorería) ha sido estabilizada técnicamente. Todos los errores bloqueantes de build, TypeScript y pruebas han sido neutralizados. Se ha establecido una arquitectura de línea base sólida y se ha organizado la estructura de carpetas de scripts.

## Stack Detectado
- **Framework:** Next.js 16.x App Router
- **UI:** React 19, Tailwind CSS, shadcn/ui
- **Base de Datos:** PostgreSQL (vía Supabase y Prisma)
- **Autenticación:** `@supabase/ssr`
- **Tests:** Vitest, Playwright (configurado)

## Árbol Funcional Real
- `(dashboard)/operativa`: Gestión diaria (tareas, documental, presupuestos, etc).
- `(dashboard)/configuracion`: Parámetros de la plataforma.
- `(dashboard)/gobierno-maestros`: Configuración maestra y seguridad.
- `(dashboard)/pizarra`: Componentes visuales Kanban/Boards.

## Sistemas de Conexión
El sistema utiliza dos conexiones principales:
1. **Prisma:** Para migraciones, semillas (seeds) de base de datos (`seed_elite_v2.ts`, `seed_maestro.ts`, etc), y tareas backend/scripts en `scripts/database`.
2. **Supabase SSR / Client:** Para las llamadas dentro del framework Next.js, autenticación de usuarios y acceso multitenant, respetando las políticas RLS.

## Flujos Identificados
- **Autenticación:** Vía Supabase SSR `auth.getUser()`.
- **Multitenancy (BYOD):** Resuelto activamente mediante `tenant.ts` (descifrado en servidor) e inyectado al `getTenantClient`.
- **Service Role:** Confinado correctamente al servidor. No existe exposición al navegador.
- **Estado de Build:** Estable. 0 Errores críticos.
- **Deuda Técnica Mitigada:** Archivos duplicados como `/tasks` (redirigido a `/tareas`) y `REvisar` fueron erradicados. Se estableció `src/modules` para contener la arquitectura limpia en el futuro.
