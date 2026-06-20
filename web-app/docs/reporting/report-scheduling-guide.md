# ⚙️ Guía de Scheduling y Programación Automática

El Motor de reportes se engancha directamente con la base de `eth_scheduled_jobs` del sistema de Automatización General implantado en la Fase 21.

## Cron Syntax Asignable a Reportes
Cuando un CFO pincha "Programar" en UI, el Backend inserta un record `type: REPORT_GEN_JOB`.
El *Asynch Worker Engine* despertará diariamente, llamará de manera sintética al endpoint Interno `/api/reports/generate` con contexto Suplantado del Operador Original y depositará un UUID Snapshot dentro de `eth_report_runs`.

## Prevención Fallos
Si el Worker no logra renderizar el PDF o falla el Stream (Umbral DB o IA Latency), se aborta la tarea marcando el Report como `FAILED`, con traza directa a la Dead-Letter Queue Ops.
