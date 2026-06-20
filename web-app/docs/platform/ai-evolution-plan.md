# 🧠 Lyntra OS — Plan de Evolución IA

## 1. Mejoras Implementadas (Motor Neuronal v7.0)

### Expansión de Contexto
El motor de IA pasó de reconocer 3 intenciones a 6, con respuestas más ricas y accionables:

| Intención | Keywords | Fuente de Datos | Output |
| :--- | :--- | :--- | :--- |
| **Liquidez** | caja, liquidez, cash, saldo | `bank_accounts`, `eth_financial_products` | Posición de caja, ratio deuda/caja, estado |
| **Bancos** | banco, cuentas, iban | `bank_accounts` | Top 5 cuentas por saldo con IBAN |
| **Deudores** | deudor, cobr, moroso, aging | `bank_transactions` (no reconciliadas) | Cobros pendientes con contrapartida y fecha |
| **Forecast** | previsi, forecast, proyecci | `cf_forecast_lines` | Flujo neto previsto con recomendación |
| **Riesgo** | riesgo, risk, alerta | `ConsolidationEngine` | Nivel de riesgo (ALTO/MODERADO/BAJO) con ratio de cobertura |
| **Fallback** | * | — | Guía de áreas disponibles |

### Alertas Predictivas Mejoradas
El endpoint `/api/ai/predictive-alerts` ahora analiza:
- Nivel de liquidez (umbral 50k EUR)
- Pagos pendientes en Kanban (umbral 3 tareas)
- Compromisos de Forecast a 7 días
- Transacciones bancarias sin conciliar (umbral 10)

## 2. Backlog de Evolución IA
- [ ] Análisis comparativo multi-empresa ("¿Qué empresa tiene más riesgo?").
- [ ] Detección de tendencias mensuales (variación de caja MoM).
- [ ] Explicación automática de desviaciones (vs. forecast previo).
- [ ] Reducción de latencia con cache pre-computado de agregados.
- [ ] Integración de voz-a-texto para consultas rápidas.
