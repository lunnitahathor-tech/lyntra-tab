# 🔌 Conexiones Documentales y Storage Nodos (Providers)

Los proveedores de almacenamiento (`eth_doc_providers`) actúan como nodos perimetrales descentralizados. Esto permite a la compañía segregar información técnica en un AWS S3 `[S3]` y al mismo tiempo dejar facturas fiscales en un directorio corporativo amigable `[SHAREPOINT]`.

## Seguridad Zero Trust

**Aviso de Credenciales**: Nunca registrar llaves estáticas (API Keys de S3, tokens de SharePoint OATH2) en el Front End o Base de Datos plana. Lyntra requiere un sistema Secure Vault/KMS para inyectar bajo el string de `credentials_ref`.

## Health Check
Las integraciones mantienen los contadores `last_sync_at` y `last_error` en la tabla maestra. Si una sincronización falla debido a permisos expirados, su status pasará a rojo `ERROR`, forzando el aviso técnico pertinente en el Dashboard principal Documental.
