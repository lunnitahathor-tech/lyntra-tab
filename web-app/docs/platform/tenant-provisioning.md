# 🏛 Provisionamiento de Tenants (Despliegues)

Lyntra OS ya no depende de scripts manuales SQL perdidos en repositorios para dar de alta clientes corporativos o ramificaciones. En Lyntra, cada organización matriz es un "Tenant".

## Master Pipeline `eth_tenants`
Cuando se invoca una petición sobre `/api/platform/tenants`, la plataforma realiza un "Bootstrap Lógico". 
Esto significa que automáticamente inyecta:
- 1 Registro Global de Tenant (Franquicia Maestra).
- 3 Entornos Técnicos paralelos atados a él (`DEV`, `STAGING`, `PROD`).
- 1 Auditoría Forense (`BOOTSTRAP`) en los `eth_provisioning_logs`.

Estas transacciones heredan seguridad total de RLS (PostgreSQL), solo la `service_role` y operadores que compartan `platform.view/manage` podrán listar dichas identidades maestras.
