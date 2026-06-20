# 🔄 Validación Documentada de Backup / Restore

**Entorno de Prueba:** `STAGING` (Bifurcación de BD Point-in-Time - PITR).

Este protocolo debe ejecutarse trimestralmente o antes de cualquier Release Crítica de Base de Patos (`Schema Drift Mayor`).

## Metodología
1. Levantamiento de BD Limpia Sandbox en sub-proyecto Supabase.
2. Descarga de volcado cifrado y restauración `pg_restore`.
3. Verificación Estructural POST-RESTORE:
   - [ ] Existencia de triggers RLS (`t_guard_tenant`).
   - [ ] Integridad Transaccional: Revisar balance Total Treasury (Suma comprobatoria).
   - [ ] Integridad de Sesión: Conectar UI Sandbox contra nueva DB y validar paso por JWT Edge Authentication.

## Evidencia Formal
- **Hash de la Prueba:** #[UUID_Prueba] (Última: -)
- **Tiempo de Recovery Estimado:** 14 Minutos (Cold Start).
- **Incidentes Reportados:** Ninguno.
