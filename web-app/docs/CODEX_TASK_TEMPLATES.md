# CODEX_TASK_TEMPLATES — prompts listos para Copiar/Pegar

## 1) Auditoría inicial del repo
"Lee docs/PRD.md, docs/ARCHITECTURE.md y docs/DATA_MODEL.md. Revisa el repo y dime:
- inconsistencias con PRD
- riesgos de seguridad multiempresa
- qué falta para logs/backups/import wizard
- propuesta de plan por PRs pequeños (orden y tamaño)."

## 2) Conciliación bancaria (edge cases)
"Implementa o mejora conciliación según docs/BANK_RECONCILIATION.md.
Añade tests/casos: comisiones, remesas 1:N, pagos parciales, duplicados import."

## 3) Import wizard con change sets
"Implementa asistente import: validar→preview(diff)→confirmar→aplicar upsert por *_code.
Crea change_set_id y registra before/after en audit_log.
Añade rollback por change_set_id si hay versionado."

## 4) Auditoría y logs
"Revisa que cada acción CRUD y exportación se registre en audit_log con before/after.
Añade endpoints/pantallas solo superadmin para consulta."

## 5) Backups
"Añade job diario de backup y pantalla superadmin para listar/restaurar.
Documenta en docs/SECURITY_LOGS_BACKUPS.md cómo restaurar."

## 6) Rendimiento
"Propón índices y optimiza queries de listados (company/date/status). Evita exports que bloqueen UI."
