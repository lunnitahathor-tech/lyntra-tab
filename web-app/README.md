# Lyntra Web App

Aplicación Next.js activa de `treasury-os`.

## Fuente de verdad actual

El sistema funcional se organiza principalmente en:

- `src/app/(auth)`
- `src/app/(dashboard)`
- `src/app/api`
- `src/shared`
- `src/components`
- `src/contexts`
- `src/hooks`
- `src/lib`

## Shell activo

La navegación y estructura visual vigentes salen de:

- `src/shared/layout/enterprise/EnterpriseShell.tsx`
- `src/shared/layout/enterprise/Sidebar.tsx`
- `src/shared/layout/enterprise/Topbar.tsx`

## Carpetas no canónicas

Estas rutas existen en el repo, pero no deben tomarse como base del sistema productivo mientras se estabiliza:

- `backups_migration/`
- `src/src/`
- `src/app/REvisar/`
- `tmp/`
- `scratch/`

## Ejecución

```bash
npm run dev
```

## Validación objetivo

La estabilización del proyecto busca dejar operativo el árbol activo con:

- rutas coherentes
- datos reales
- contratos backend unificados
- misma estética actual
