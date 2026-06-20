# SECURITY_LOGS_BACKUPS — controles de seguridad

## Borrado
- Módulos sensibles (empresas, bancos/cuentas, usuarios, roles, permisos): borrar solo superadmin.
- Soft delete por defecto (reversible).
- Borrado definitivo: doble confirmación + motivo + log.

## Audit log (mínimo)
- acción, entidad, record_id, user, company, timestamp, old_values/new_values, change_set_id, export_filtros.

## Backups
- diario (snapshot) + retención 30 días (mínimo).
- pantalla superadmin: ver backups + restaurar.
- recomendado: PITR.

## IA / Chat
- IA solo sugerencias, siempre con confirmación.
- El chat no debe romper el aislamiento multiempresa.
