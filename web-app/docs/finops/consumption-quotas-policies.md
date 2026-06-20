# 🛡️ Políticas y Cuotas de Consumo (FinOps Limits)

Lyntra permite pasar de modo pasivo ("Mirar") a activo ("Controlar") su gasto y capacidad de computo configurando cuotas para los tenants operacionales.

## La Tabla de Cuotas `eth_finops_quotas`

Esta arquitectura maneja el límite (`limit_value`) sobre un `resource_type` particular de cada Tenant (`company_id`). 

Tipos de recursos soportados:
- **`AI_RUNS`**: Consultas directas realizadas a Lyntra IA.
- **`ASYNC_JOBS`**: Llamadas a colas asíncronas para reportes y backgrounds continuos.
- *(Futuro)* `EXPORT_RECORDS`, `STORAGE_MB`.

### Generación de Alertas Preventivas

Lyntra procesa la cuota con el campo porcentual (`alert_threshold_percent`).
- *Ejemplo: Una cuota AI_RUNS configurada a 1,000 límites con 80% Threshold alertará al usuario si actualmente lleva 801 consultas tirando un aviso a color rojo en la UI (`DEGRADED / ALERTS`).*

### Operativa Diaria

Un Administrador desde el subtab **Cuotas & Límites** puede designar la política:
1. Agregando el tipo de recurso que desea contener.
2. Ingresando las métricas de umbral mensuales.
3. Se invoca `/api/finops/quotas` realizando un `UPSERT` en PostgreSQL que sobrescribe y rastrea el audit trail oficial como `FINOPS_QUOTA_UPDATED`.
