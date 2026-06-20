# TEST_CHECKLIST — pruebas mínimas antes de uso real

## Import/Export
- Import empresas: preview + confirmar; crea/actualiza correctamente por company_code.
- Export: respeta filtros y permisos; audit_log registra exportación.

## Bancos
- Import movimientos: dedupe si se reimporta.
- Conciliación: auto-confirmed con scoring alto; suggested en medio; exception en bajo.
- Edge cases: comisión + pago; remesa 1:N; pago parcial.

## Gastos (móvil)
- Ticket con adjunto obligatorio, OCR, aprobación y conciliación.

## Backups/restore
- existe backup diario; superadmin puede restaurar snapshot (al menos en staging).

## Seguridad
- usuario de una empresa NO ve datos de otra.
- no-superadmin NO puede borrar en empresas/bancos/usuarios.
