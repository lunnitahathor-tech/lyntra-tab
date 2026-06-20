# 🚑 Runbooks de Catástrofe (Backup y Restore)

Para casos de Data Loss extremo (Disaster Recovery), Lyntra OS soporta RTO/RPOs críticos orquestados vía el log forense y snapshots diarios.

## RPO & RTO Expectativas
Dependiente siempre del proveedor de Cloud Database (Típicamente AWS RDS apuntado por Supabase), recomendamos PITR (Point in time recovery) garantizado de 7 días.

## Protocolo DRP Inicial (Fase 1)
1. **Identificación**: Alerta de degradación de Tenant (Data Corrupted `DEGRADED`).
2. **Pausa del Tenant**: Ingresar a *Plataforma & DevOps* -> *Tenants* y empujar el status a `PAUSED`. Esto impedirá inserciones que agraven la corrupción y congelarán Workers Automáticos.
3. **Rollback**: Emitir comando de reversión SQL al PITR o inyectar el Backup cifrado correspondiente al `company_id`.
4. **Log Restitutivo**: Un script oficial dejará registro como `RESTORE` finalizado con éxito en los `eth_provisioning_logs`.
