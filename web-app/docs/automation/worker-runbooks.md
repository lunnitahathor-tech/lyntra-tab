# 🚨 Lyntra OS — Runbooks de SRE y Observabilidad Asíncrona

## Incidente: Jobs Atascados (Stuck Jobs)

**Síntoma:** Alertas del panel de estado indican que hay jobs atascados (`PROCESSING > 30m`). El badge general se pinta color AMARILLO (Degradado).
**Diagnóstico:**
- Existe un Job que experimentó un Fallo de Red Crítico que tiró la base de datos o el proceso de Node.js antes de emitir la petición de fin (`eth_fail_job` o `eth_complete_job`).
- Deadlock prolongado dentro de una Integración a Terceros (e.g. Espera infinita sin HTTP timeout configurado).
**Acciones / Runbook:**
1. Navega a `Gobierno & Maestros > Automatización > Cola de Trabajos`.
2. Opcionalmente consultar logs de servidor por errores letales.
3. El proceso nativo de la capa de API permitirá abortar manualmente un Job colgado modificando el estado mediante Script o a la base de datos (e.g., Update Status -> PENDING) y borrar el `locked_at`.
**Rollback/Contención:** Si el fallo es general del tercer sistema conectado, apagar momentáneamente las dependencias que estén causando el timeout en el Scheduling Tab.

## Incidente: Dead-Letter Queue (DLQ) Muy Extensión

**Síntoma:** Alertas operativas disparan mensajes sobre alta carga de Fallos Terminales (`FAILED`) en el panel principal.
**Diagnóstico:**
- Múltiples reintentos terminando en FAILED evidencian que el backoff programado fue insuficiente o que el contexto guardado está viciado. Por ejemplo, la API bancaria del Trigger originó un Error 401 por Expiração del Token.
**Acciones / Runbook:**
1. En la pestaña de `Salud & SRE`, examinar los motivos de ERROR en el feed del DLQ.
2. Si fue un error puramente técnico y ha sido resuelto por soporte (e.g. restaurar la integración), usar la acción **REINTENTAR** de la UI que borrará los _attempts_ previos del Job y lo mandará al estado `PENDING` para ser recogido por un Worker.
3. Si el job no debe correr nunca más por seguridad contable, usar **CANCELAR**.

## Incidente: Sistema General "DOWN"

**Síntoma:** Salud "DOWN". Ninguna fila asincrónica procesando. No podemos conectarnos a base de datos externa.
**Runbook:** Contactar al L3 (Lyntra Platform Team). En este caso, el motor asíncrono no despacha ni un solo paquete para resguardar la persistencia y asegurar cero fallos parciales a las tareas.
