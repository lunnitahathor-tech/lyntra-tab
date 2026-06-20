# PRD — TreasuryOS (resumen)

## Objetivo
Gestión de tesorería multiempresa (5 empresas) con bancos, conciliación, previsión, gastos/tickets, compras/aprobaciones, proveedores/clientes, calendario y panel grupo.

## No negociables (plataforma)
- Import/Export Excel en maestros y listados operativos con asistente: validar → preview → confirmar → aplicar (upsert por *_code).
- Buscador + filtros en todos los módulos + exportar exactamente lo filtrado.
- Logs/audit_log completo (create/update/delete/restore/import/export/login) con before/after.
- Backups diarios + restauración.
- Soft delete por defecto + borrado restringido en módulos sensibles (solo superadmin).
- Permisos por rol + por empresa (aislamiento).

## Fases
### V1
- Auth + roles/permisos + logs + backups + soft delete.
- Bancos: cuentas + movimientos + conciliación (scoring) + excepciones + 2 checks (contabilizado / pagado inforcee).
- Calendario operativo de pagos/cobros.
- Gastos empleados (ticket + adjunto + OCR bajo demanda + aprobación + conciliación).
- Kanban + alertas.

### V1.5
- Solicitudes compras/viajes + aprobaciones por matriz.
- Facturas proveedor OCR + validación 2/3-way si aplica.
- Campañas de pago (propuesto → aprobado → pagado).

### V2
- Proyectos (ROI/payback/cashflow) + gráficos.
- Chat interno completo.
- IA asistente (solo sugerencias, con confirmación y auditoría).

