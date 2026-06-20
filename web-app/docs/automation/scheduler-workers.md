# 📅 Lyntra OS — Scheduler & Workers (Ejecución Asíncrona)

## 1. Arquitectura de Ejecución

El pipeline de ejecución asíncrona de Lyntra OS implementa un modelo basado en Pull y Colas Bloqueantes (`eth_job_queue`) para garantizar idempotencia, control de reintentos y tolerancia a fallos.

El componente central es el **Worker Engine** (`worker-engine.ts`), que se invoca mediante un webhook programado (e.g. Vercel Cron) apuntando a `POST /api/automation/worker/run`.

```mermaid
graph TD
    A[Cron o Scheduler Externo] -->|POST| B[/api/automation/worker/run]
    B --> C(Worker Engine)
    C --> D{1. Evaluar Scheduler}
    D --> E[eth_scheduled_jobs]
    E -->|next_run_at <= NOW| F[Encolar en eth_job_queue]
    F --> G{2. Procesar Cola}
    D --> G
    G --> H[eth_job_queue]
    H -->|status IN 'PENDING', 'RETRY'| I[eth_claim_next_job (Bloqueo transaccional)]
    I --> J(Ejecutar Logic: job_type)
    J -->|Success| K[eth_complete_job]
    J -->|Fail| L[eth_fail_job (Exponential Backoff)]
    L -->|max_attempts superado| M[DEAD_LETTER / FAILED]
```

## 2. El Scheduler (`eth_scheduled_jobs`)

El scheduler permite programar tareas en el futuro sin que dependan de un disparador del usuario (trigger).

**Campos principales:**
- `schedule_type`: `ONCE` (una vez) o `RECURRING` (periódico).
- `cron_expression`: Utiliza un parsing estándar configurado (e.g., `daily`, `weekly`, `monthly`, `hourly`).
- `next_run_at`: Siguiente ejecución. El Worker Engine usará esto para encolar un `job` cuando llegue el momento.

## 3. Concurrencia e Idempotencia

### Reclamación Segura
Para evitar que dos workers procesen el mismo job simultáneamente, la obtención se realiza usando la función RPC en PostgreSQL `eth_claim_next_job`. Esta evalúa el `next_retry_at` y bloquea la fila mediante `FOR UPDATE SKIP LOCKED`.

### Idempotencia en Acción
Cada job puede definir un `idempotency_key` en su `payload`. Si no se define, se utilizará su UUID. Así se evitan dobles encolamientos para tareas delicadas como notificar al banco o ejecutar un barrido de conciliación.

## 4. Backoff y Límite de Intentos

Todos los fallos se rutean hacia `eth_fail_job`. Este subprograma calcula el delay de forma exponencial (10min base) hasta un cap de 1 hora.

1. Primer Fallo → next_retry = NOW + 10 min
2. Segundo Fallo → next_retry = NOW + 20 min
3. Tercer Fallo → next_retry = NOW + 40 min

Si el número de intentos agota el campo `max_attempts` del job, la tarea es enviada al estado terminal `FAILED` garantizando su retención para auditoría de incidentes (Dead Letter).
