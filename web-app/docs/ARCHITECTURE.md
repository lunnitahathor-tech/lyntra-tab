# ARCHITECTURE — recomendación para construir rápido y mantener

## Principio
Modularidad + trazabilidad + multiempresa segura.

## Componentes recomendados
- API (CRUD + workflows): approvals, payments, reconciliation, imports.
- BD relacional con RLS por empresa (o equivalente) + índices por company/date/status.
- Frontend con tabla estándar (search/filter/export) reutilizable.

## Controles críticos
- Change sets (import) + rollback.
- Audit log central.
- Backup/restore automatizado.
- Seguridad en cambios sensibles (IBAN/beneficiarios) con revalidación y doble aprobación.

## Límites de V1
- No integrar "todo" (chat/IA avanzados) hasta que bancos/conciliación esté estable.
