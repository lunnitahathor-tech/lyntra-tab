# CODEX_HANDOFF — cómo dejar TreasuryOS listo para iterar con Codex

Objetivo: que Codex pueda leer el proyecto, entenderlo rápido, y mejorar sin romper nada.

## 1) Requisitos para que Codex funcione bien
- Todo el código y documentación dentro del repo (una carpeta).
- Convenciones claras (nombres de carpetas, scripts de arranque y pruebas).
- PRD + arquitectura + modelo de datos + flujos + checklist de pruebas.

Codex CLI puede inspeccionar el repositorio, editar ficheros y ejecutar comandos dentro del directorio seleccionado,
así que mantenerlo ordenado y con scripts de tests acelera mucho las iteraciones.

## 2) Convenciones recomendadas del repo (cuando exista código)
- /apps/web            (frontend)
- /apps/api            (backend)
- /packages/shared     (tipos, utilidades)
- /infra               (docker, deploy, backups)
- /docs                (documentación funcional y técnica)
- /data                (plantillas y datos de ejemplo)
- /scripts             (migraciones, seeds, mantenimiento)
- /.env.example        (plantilla de variables)

## 3) Guardarraíles (para evitar que Codex rompa producción)
- Prohibido borrar tablas o datos sin migración y sin plan de rollback.
- Soft-delete por defecto; borrado definitivo solo superadmin con doble confirmación.
- Toda exportación/log debe respetar permisos (RLS multiempresa).
- Cambios grandes: se hacen en ramas y con PRs revisables.
- Cambios de conciliación: siempre añadir casos de prueba de edge cases.

## 4) Qué pedirle a Codex (orden)
1) Auditoría del repo: estructura, scripts, tests.
2) Seguridad: permisos, RLS, endpoints sensibles.
3) Bancos/conciliación: reglas + edge cases + performance.
4) Import/export: wizard + change sets + rollback.
5) UX: buscador/filtros/export consistentes.
6) Optimización: índices, queries, exports grandes.

## 5) Señales de calidad (Definition of Done)
- Cambios con tests (aunque sean manuales documentados).
- Sin ruptura de permisos multiempresa.
- Logs registran create/update/delete/import/export con before/after.
- Backups diarios y restauración comprobable.
