# Módulos de Dominio (Domain Modules)

Este directorio consolida la arquitectura modular limpia (Clean Architecture) de LyntraTab.
El objetivo es aislar la lógica de negocio, reglas financieras y operaciones de base de datos fuera de los Server Components o Route Handlers de Next.js.

## Estructura por Módulo

Cada módulo (ej. `operativa`, `configuracion`, `gobierno-maestros`) debe organizarse internamente en:

1. **`services/`**: Casos de uso y lógica de negocio. Dependen de los repositorios.
2. **`repositories/`**: Acceso a datos (Supabase/Prisma).
3. **`models/` o `entities/`**: Tipos e interfaces puras del dominio.
4. **`tests/`**: Unit tests de la lógica del módulo.

## Progreso de Migración

Actualmente, el sistema está en proceso de estabilización. La lógica residente en `src/app/api/*` y `src/components/*` deberá ir refactorizándose progresivamente hacia sus respectivos módulos y servicios aquí definidos, asegurando primero una cobertura total mediante tests End-to-End o unitarios.
