# 👮 Guía de Administración (Conectividad)

## Seguridad y Gobernanza de Extracciones
Toda creación o manipulación de una configuración técnica debe estar avalada por los permisos de roles `integrations.manage` mediante tu módulo RBAC.

### Registro de Integración Segura (`eth_integrations`)
Lyntra requiere que todas las claves descansen de forma segura bajo un sistema KMS o HashiCorp Vault. El panel Web expone un proxy o un alias (ej: `KMS_VAULT_REF_MOCK`), pero jamás las contraseñas planas de SAP o Salesforce. Las auditorías (`eth_activity_log`) también detectan accesos indautados.

### Aislamiento (Multicompany)
Al configurar conexiones, es indispensable designar el *company_id*. Operaciones bidireccionales ERP de la compañía A NUNCA contaminarán las estructuras C porque el endpoint central corta de facto en RLS cualquier consulta cruzada.
