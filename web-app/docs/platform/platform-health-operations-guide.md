# 🩺 Guía Operativa de Salud de Plataforma

Este documento asienta la operativa SRE para tratar los datos visualizados en `/plataforma-devops/health`.

## 1. Tratamiento de Alarmas (Warn/Error)
- **Umbral de Alerta:** Errores HTTP 500 > 1% del tráfico durante una ventana de 5min lanza P1.
- **Dead-Letter Queue:** Un repunte > 10 jobs parados sin success tras MÁX_RETRIES debe acudirse manualmente a la consola de AWS SWF / UI local y revisar los trace ID. O escalar P2 a L2 Ops (Backlog).

## 2. Acciones del Operator
El Operador SRE o DevOps L1 debe revisar:
1.  Si PostgreSQL Subsys marca DEGRADED, verificar Supabase Pooler o Pool sizes agotados. Escalar la CPU en consola de Data Provider.
2.  Si la Auth Edge API arroja Warns, escalar a Seguridad.
3.  Webhooks Timeout repetitivos suelen significar bloqueos de IPs o firewalls ajenos, derivar o notificar al Supplier o al banco originario de conexión OpenBanking.
