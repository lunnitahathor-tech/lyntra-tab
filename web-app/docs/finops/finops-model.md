# 🧠 Lyntra OS — Modelo de FinOps y Gobierno de Costes

El módulo de FinOps en Lyntra proporciona visibilidad ejecutiva sobre qué operaciones, módulos y empresas provocan los mayores costes de computación, inteligencia artificial y procesos asíncronos. Dado que Lyntra OS opera de forma Multi-Tenant (Multicompany), centralizar el consumo para los operadores o fragmentarlo por empresa es vital para la resiliencia del negocio.

## 1. La Taxonomía del Coste (Cost Taxonomy)

El sistema agrupa y estima los gastos en tres familias principales:

### Inteligencia Artificial (AI Runs)
- **Métricas Base:** Llamadas procesadas almacenadas en `brain_ai_runs`.
- **Topologías:** Se diferencian por `intent` o agente (e.g. Chat vs Conciliación vs Pronóstico).
- **Coste Estimado:** Lyntra asigna un coste estándar proxy ($0.015/run) para homogenizar el coste de LLMs, sin embargo, el backend FinOps agrupa la volumetría dura para su auditoría y alertas.

### Motor de Automatización (Workers & Async Jobs)
- **Métricas Base:** Instancias de ejecución capturadas vía `eth_job_queue` en estado de completado o reintentado/fallido.
- **Topologías:** Agrupación basada en el tipo de trabajo asíncrono (`job_type`). Los workers que ejecutan tareas pesadas se catalogan como costes operacionales directos.
- **Coste Computacional:** Estimado internamente para visibilidad ($0.002/job).

## 2. Aislamiento Financiero Multicompany

1. **Visibilidad Estricta:** Un usuario local jamás consolidará datos financieros globales del grupo (a menos que use el selector de "Todas Múltiples Empresas" teniendo el RBAC correspondiente).
2. **Propiedad del Recurso:** Cada evento consumible transfiere incondicionalmente el `company_id` a la base de datos subyacente. Los cálculos realizados por `/api/finops/metrics` siempre inyectan la condición de filtrado al vuelo.

## 3. Próximos horizontes
El sistema sienta las bases para registrar Storage Documental o facturadores de módulos (SaaS Licensing Metrics). Toda arquitectura FinOps futura debe inyectar queries en `metrics/route.ts` siguiendo este patrón de costo-volumétrico.
