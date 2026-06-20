# 🩺 Lyntra OS — Guía Operativa de Salud del Motor Asíncrono

## 1. Monitorización de SRE
Lyntra OS expone métricas y estados del motor de automatización a través de la pestaña **Salud & SRE**. Las métricas extraídas en `/api/automation/health` son:

- **Estado DB**: Verifica si hay latencia o fallos conectando al Pool de base de datos (`eth_companies`).
- **Jobs en Cola**: Jobs pendientes en `PENDING` o `RETRY`. Idealmente debería estar bajo < 100.
- **Jobs Atascados**: Jobs en estado `PROCESSING` pero cuyo `locked_at` superó los 30 minutos sin recibir confirmación. Provoca alerta.
- **Dead-Letter**: Fallos Terminales (`FAILED`) en bandeja para decisión manual.
- **Jobs Completados**: Últimas 24h para analizar rendimiento del scheduler.

## 2. Tipos de Estado Global

| Estado | Significado | Intervención |
| :--- | :--- | :--- |
| `HEALTHY` | Todo opera con normalidad. | Ninguna. |
| `DEGRADED` | Jobs atascados, o la cola PENDING crece sin control (>100), o el Dead-Letter está muy cargado. | Consultar a nivel infraestructura si hay Workers operativos (e.g. Vercel Cron). |
| `DOWN` | Error grave. Base de datos caída o inaccesible. | Escalar al equipo de Infraestructura y bases de datos. |

## 3. RBAC de la Operación

- Visualizar la Salud & Dead-Letter: `automation.ops.view` o super admin real (`automation.manage`).
- Reintentar/Cancelar jobs de DLQ: `automation.manage`.
- **Importante:** Cada empresa ve SOLO la métrica de su Cola Asíncrona filtrando por `company_id`. No existe fugas cross-tenant por directiva del RLS y check en capa API.
