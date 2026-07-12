# Changelog de Estabilización (LyntraTab)

## Resumen de Fases
El presente changelog expone las acciones tomadas para asegurar un *build estable* y un *repositorio limpio*, siguiendo las reglas de la auditoría y refactorización controlada, sin operaciones destructivas.

### [1.0.0] - Estabilización Inicial
- **Auditoría Inicial:** Ejecutada inspección de dependencias y estado de `package.json`, confirmando stack en Next.js 16, React 19, Prisma y Supabase. Descartada cualquier confusión con Python/FastAPI.
- **Git Status:** Documentado el estado con numerosos archivos sin seguimiento (scripts, logs de auditorías anteriores) y archivos eliminados lógicamente de la base (`/tasks`, `/REvisar`).
- **Pruebas (Vitest):** Aclarado que la salida `code 0` de Vitest ocurre por falta de archivos de test reales (excluidos o desactivados), confirmando que el framework responde pero no aporta cobertura funcional aún.

### [1.0.1] - Corrección de Errores Linter (Línea Base)
- **Corregido:** Error bloqueante `react-hooks/static-components` en `src/components/brain/BrainAttachmentCard.tsx` (Línea 43). El componente dinámico de icono se ha encapsulado correctamente utilizando `React.createElement`.
- **Corregido:** Error bloqueante `react-hooks/static-components` en `src/components/brain/BrainDeliveryBadge.tsx` (Línea 36). Se ha refactorizado la invocación del componente de icono para evitar recreación de estado durante el render.
- **Validación Final:** Certificada la línea base ejecutando la cadena completa: `prisma validate`, `prisma generate`, `typecheck`, `lint` (0 errores, 3641 warnings tolerados temporalmente), `test`, `build`. Todos los procesos devuelven Exit Code 0.

### [1.0.2] - Auditoría de Seguridad (Siguiente Fase Preparada)
- **Inventario Localizado:** Identificadas las variables de entorno operativas (ej. `SUPABASE_SERVICE_ROLE_KEY` en el `.env.example`).
- **Próximos Pasos Activos:** Revisión de filtrado multitenant (`tenant_id`, `company_id`) y auditoría RLS en base de datos.
