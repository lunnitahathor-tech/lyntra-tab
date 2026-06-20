# 📋 Lyntra OS — Reglas de Negocio

## 1. ¿Qué es una Regla de Negocio?

Una regla es una instrucción persistente que dice:
> "Cuando ocurra **X** en la empresa **Y**, y se cumpla la condición **Z**, ejecuta la acción **A**."

## 2. Anatomía de una Regla

```json
{
    "name": "Alerta de Liquidez Crítica",
    "company_id": "uuid-empresa",
    "trigger_event": "BALANCE_BELOW_THRESHOLD",
    "condition": {
        "field": "total_balance",
        "operator": "LT",
        "threshold": 50000
    },
    "action": "CREATE_NOTIFICATION",
    "action_config": {
        "title": "⚠️ Liquidez bajo mínimos",
        "message": "El saldo total ha caído por debajo de 50.000 EUR"
    },
    "severity": "CRITICAL",
    "is_active": true
}
```

## 3. Catálogo Inicial de Reglas Recomendadas

### Prioridad 1 — Tesorería
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Liquidez crítica | `BALANCE_BELOW_THRESHOLD` | `CREATE_NOTIFICATION` | CRITICAL |
| Importación fallida | `IMPORT_FAILED` | `CREATE_TASK` | HIGH |
| Movimientos duplicados | `RECONCILIATION_MISMATCH` | `CREATE_TASK` | MEDIUM |

### Prioridad 2 — Capital Circulante
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Aging >90 días | `AGING_CRITICAL` | `CREATE_TASK` | HIGH |
| Gap de caja previsto | `FORECAST_CASH_GAP` | `CREATE_NOTIFICATION` | MEDIUM |

### Prioridad 3 — Fiscalidad
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Vencimiento fiscal <7d | `FISCAL_DEADLINE` | `CREATE_NOTIFICATION` | HIGH |

### Prioridad 4 — Cierre & Auditoría
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Checklist estancada | `CHECKLIST_STALLED` | `CREATE_NOTIFICATION` | MEDIUM |
| Descuadre conciliación | `RECONCILIATION_MISMATCH` | `CREATE_APPROVAL` | HIGH |

### Prioridad 5 — Operativa
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Tarea vencida | `TASK_OVERDUE` | `CREATE_NOTIFICATION` | MEDIUM |

### Prioridad 6 — Lyntra IA
| Regla | Trigger | Acción | Severidad |
| :--- | :--- | :--- | :--- |
| Riesgo IA grave | `AI_RISK_DETECTED` | `LOG_AUDIT` + `CREATE_NOTIFICATION` | CRITICAL |

## 4. API para Gestión de Reglas

| Método | Endpoint | Permiso |
| :--- | :--- | :--- |
| `GET` | `/api/automation/rules?company_id=x` | `automation.view` |
| `POST` | `/api/automation/rules` | `automation.manage` |
| `PATCH` | `/api/automation/rules` (toggle) | `automation.manage` |

## 5. Gobernanza
- Solo usuarios con `automation.manage` pueden crear/activar reglas
- Las reglas desactivadas no se evalúan
- Toda modificación queda registrada en `eth_activity_log`
- Las reglas son por empresa — nunca cruzan tenant boundaries
