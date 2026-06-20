# 📑 Evidencias ISO 27001 / SOC 2 (Preparation Pack)

Esta fase provee a Lyntra OS de artefactos auditables orientados a inspectores de seguridad externos.

1. **Gestión de Cuentas (Principio de Menor Privilegio)**
   Lyntra no opera superusuarios por defecto. El despliegue de usuarios en `eth_users` depende siempre de la matriz de asignación `eth_roles`.

2. **Cifrado en Transito y Reposo**
   Todos los Endpoints operan estrictamente en Next Edge. La persistencia base cuenta con TDE (Transparent Data Encryption) provisto por AWS/Supabase, y `vw_secure_integrations` añade Data Masking in-transit.
