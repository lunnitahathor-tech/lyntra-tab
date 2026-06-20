# 🗄️ Guía de Datasets Ejecutivos

Los *Datasets Ejecutivos* son colecciones limpias y sanitizadas creadas desde la Capa Semántica destinadas al BI Ejecutivo y reportes cruzados.

## Metodología

Cualquier pantalla financiera del Corporate Dashboard en `Lyntra OS` ya no consume `bank_accounts` o `eth_job_queue` usando lógicas propias para sumar los totales. En su lugar, el puente `/api/analytics/kpis` retorna colecciones preparadas.

## Datasets Canónicos Aprobados
- **Dataset - Liquidéz Central**: Refleja posiciones consolidadas, depuradas por status y con visibilidad RLS estricta.
- **Dataset - Salud de Operativa**: Concreta las anomalías, costes indirectos y estado de los workers listos para imprimirse en PDF o ser digeridos por los reportes ejecutivos de `Lyntra IA`.

**Auditabilidad:** Al interactuar en la vista de Data Quality o BI, cualquier acción sensitiva debe auditarse como acceso analítico (Alinear Action Rule: `analytics.datasets.view` al backend).
