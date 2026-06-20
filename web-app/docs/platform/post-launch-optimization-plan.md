# ⚡ Lyntra OS — Plan de Optimización Post-Launch

## 1. Optimizaciones de Rendimiento Aplicadas

### A. API — Dashboard Stats (`/api/dashboard/stats`)
- **Antes**: Descargaba TODOS los registros de `brain_ai_runs` para contar éxitos. O(n) en memoria.
- **Después**: Dos queries `COUNT` paralelas con `head: true`. O(1) en memoria.
- **Mejora estimada**: 90% reducción de payload en dashboards con >100 runs de IA.

### B. SWR Polling — Hooks de Tesorería (`useTreasury.ts`)
- **Antes**: `refreshInterval: 30_000ms`, `revalidateOnFocus: true`, `dedupingInterval: 5_000ms`.
- **Después**: `refreshInterval: 60_000ms`, `revalidateOnFocus: false`, `dedupingInterval: 10_000ms`.
- **Mejora**: ~50% menos llamadas API por minuto. Navegación más fluida en tabs.

### C. IA — Alertas Predictivas (`/api/ai/predictive-alerts`)
- **Antes**: Usaba columna inexistente `balance` y generaba una alerta mock siempre.
- **Después**: Usa `current_balance`, añade alertas reales de Forecast (7d) y Conciliación pendiente.
- **Impacto**: Alertas 100% basadas en datos reales.

### D. IA — Motor Neuronal (`/api/ai/chat`)
- **Antes**: 3 rutas de respuesta (caja, bancos, fallback genérico).
- **Después**: 6 rutas de respuesta (caja, bancos, deudores, forecast, riesgo, fallback guiado).
- **Mejora**: Cobertura de queries IA duplicada.

## 2. Optimizaciones Pendientes (Backlog)
- [ ] Implementar cache de agregados en memoria para `ConsolidationEngine` en grupos >50 empresas.
- [ ] Optimizar query de `bank_transactions` con índice parcial en `is_reconciled = false`.
- [ ] Evaluar Server-Sent Events para dashboards en tiempo real vs polling SWR.
