# DATA_MODEL — entidades mínimas y claves

## Claves estándar (en todo lo operativo)
- company_code
- user_code
- project_code (opcional)
- supplier_code / client_code (opcional)
- bank_account_code (opcional)
- document_id (adjunto)
- calendar_event_code (opcional)
- task_id (opcional)
- inforcee_ref (opcional)

## Entidades base
- companies, roles, users
- bank_accounts, bank_movements, reconciliation_rules
- suppliers, supplier_invoices
- clients, client_items/payments
- employee_tickets, approvals
- purchase_requests, travel_requests
- calendar_events
- projects
- tasks_kanban
- documents
- audit_log

## Reglas
- *_code es inmutable (no se cambia). Si hay que corregir, crear nuevo registro y migrar referencias.
