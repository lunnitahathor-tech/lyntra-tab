# 📊 Lyntra OS — Observabilidad del Motor de Automatización

Para operar de forma enteramente enterprise, `Lyntra OS` ya no deja `eth_job_queue` y `eth_scheduled_jobs` corriendo a ciegas. Tienen que ser observables y resilientes.

## Módulo de Métricas Central (SRE Tab)

El dashboard cuenta con un componente maestro de Estado del Motor (*Salud & SRE*) que agrega automáticamente la información.

### Pilares de Monitorización

- **Rendimiento Reciente (24h):** Verifica que los Completados mantengan un flujo estable contra las inyecciones de Schedule o Tareas Regulares.
- **Detección Stuck & Degraded Threshold:** En el momento que detecta 1 job procesando durante más de media hora (sin heartbeat del lock de Postgres), lo declara un **Job Hung** (Colgado/Atascado) y emite advertencias.
- **DLQ Operaciones de Gestión:** El Dead Letter se separa visualmente para no abrumar al panel de Reglas general sino agruparlo con resoluciones manuales y unificada para los operadores `automation.ops`.

### Seguridad

La observabilidad es un módulo 100% aislado. Todos los registros y peticiones (incluyendo los DLQ fetchs de métricas como `queue_pending` Count, etc.) deben heredar obligatoriamente el `company_id`. 
Los logs que entran y mutaciones (RETRY / CANCEL DLQ_JOB) que se realicen generan el footprint necesario (Id del actor) en el sistema de Auditoría Maestro.

---
El SRE puede diagnosticar la fiabilidad general en apenas un vistazo en la consola sin necesidad de conectarse de forma nativa a la base de datos PostgreSQL.
