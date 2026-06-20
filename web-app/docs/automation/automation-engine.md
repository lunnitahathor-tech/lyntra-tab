# ⚡ Lyntra OS — Motor de Automatización

## 1. Arquitectura

```
┌─────────────────────────────────────────────────────┐
│                  MÓDULOS ORIGEN                      │
│  Tesorería · Fiscal · Cierre · Operativa · IA       │
└──────────────────┬──────────────────────────────────┘
                   │ POST /api/automation/trigger
                   ▼
┌─────────────────────────────────────────────────────┐
│              AUTOMATION ENGINE                       │
│  src/lib/automation/automation-engine.ts             │
│                                                      │
│  1. Carga reglas activas (eth_business_rules)        │
│  2. Evalúa condiciones vs contexto del trigger       │
│  3. Ejecuta acciones según tipo de regla             │
│  4. Registra resultado en auditoría                  │
└──────────────────┬──────────────────────────────────┘
                   │
        ┌──────────┼──────────┐
        ▼          ▼          ▼
  ┌──────────┐ ┌────────┐ ┌─────────────┐
  │  Tasks   │ │ Alerts │ │  Approvals  │
  │ (Kanban) │ │(Notif.)│ │ (Workflow)  │
  └──────────┘ └────────┘ └─────────────┘
        │          │          │
        └──────────┼──────────┘
                   ▼
         eth_activity_log (Audit)
```

## 2. Tablas de Persistencia

| Tabla | Propósito | Origen |
| :--- | :--- | :--- |
| `eth_business_rules` | Reglas de negocio configurables | **NUEVO** (migración 070) |
| `eth_job_queue` | Cola de trabajos asíncronos | Existente (migración 005) |
| `eth_approval_workflows` | Flujos de aprobación | Existente (migración 005) |
| `eth_notifications` | Notificaciones operativas | Existente (migración 005) |
| `eth_activity_log` | Audit trail universal | Existente (migración 001) |

## 3. Triggers Soportados

| Trigger | Módulo Origen | Descripción |
| :--- | :--- | :--- |
| `BALANCE_BELOW_THRESHOLD` | Tesorería | Saldo cayó bajo umbral configurado |
| `FORECAST_CASH_GAP` | Cash Flow | Gap de caja detectado en previsión |
| `AGING_CRITICAL` | Capital Circulante | Deudor supera días/importe límite |
| `FISCAL_DEADLINE` | Fiscalidad | Obligación fiscal próxima |
| `CHECKLIST_STALLED` | Cierre | Checklist de cierre estancada |
| `TASK_OVERDUE` | Operativa | Tarea vencida sin resolver |
| `IMPORT_FAILED` | Tesorería | Importación de extracto fallida |
| `AI_RISK_DETECTED` | Lyntra IA | IA detecta anomalía financiera |
| `RECONCILIATION_MISMATCH` | Cierre | Descuadre en conciliación |
| `USER_CREATED` | Gobierno | Nuevo usuario registrado |
| `USER_DEACTIVATED` | Gobierno | Usuario desactivado |

## 4. Acciones Disponibles

| Acción | Output | Tabla destino |
| :--- | :--- | :--- |
| `CREATE_TASK` | Tarea en Kanban | `eth_kanban_tasks` |
| `CREATE_ALERT` | Alerta/Aviso visual | `eth_notifications` |
| `CREATE_NOTIFICATION` | Notificación para usuario | `eth_notifications` |
| `CREATE_APPROVAL` | Workflow de aprobación | `eth_approval_workflows` |
| `LOG_AUDIT` | Registro en bitácora | `eth_activity_log` |
| `ENQUEUE_JOB` | Trabajo asíncrono | `eth_job_queue` |

## 5. Evaluación de Condiciones

El engine soporta los siguientes operadores:

```json
{
    "field": "current_balance",
    "operator": "LT",       // LT, GT, EQ, GTE, LTE, EXISTS
    "threshold": 50000
}
```

## 6. Seguridad

- **RBAC**: `automation.view`, `automation.manage`, `automation.approve`
- **Multicompany**: Cada regla y ejecución está vinculada a `company_id`
- **RLS**: Las tablas tienen Row Level Security activo con `eth_has_company_access()`
- **Audit**: Toda creación, activación, desactivación y ejecución queda registrada

## 7. Manejo de Errores

- Jobs con `max_attempts: 3` y exponential backoff
- Estados: `PENDING → PROCESSING → COMPLETED | FAILED | RETRY | CANCELLED`
- Aprobaciones inmutables tras resolución (trigger guard en DB)
- Reglas que fallan no bloquean a las demás (evaluación independiente)
