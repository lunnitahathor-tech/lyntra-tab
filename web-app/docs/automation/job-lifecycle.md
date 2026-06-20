# 🌀 Lyntra OS — Ciclo de Vida de los Trabajos (Job Lifecycle)

El motor de automatización asíncrona pasa cada tarea (job) por una rigurosa máquina de estados. Ningún job queda estancado sin trazabilidad, y todos heredan de la empresa de origen (`company_id`).

## 1. Máquina de Estados de un Job

```mermaid
stateDiagram-v2
    [*] --> PENDING: Encolar Trabajo
    [*] --> SCHEDULED: Scheduler Engine (futuro)
    SCHEDULED --> PENDING: Llegada del momento (run_at)
    
    PENDING --> PROCESSING: eth_claim_next_job
    PROCESSING --> COMPLETED: Ejecución Concluida (eth_complete_job)
    PROCESSING --> RETRY: Error transitorio (eth_fail_job)
    
    RETRY --> PROCESSING: Agotamiento Timer de Backoff
    RETRY --> FAILED: Límite de intentos superado
    
    PROCESSING --> CANCELLED: Intervención humana/Abortar
    PENDING --> CANCELLED: Abortar desde UI
    
    COMPLETED --> [*]
    FAILED --> [*] (Dead Letter Queue Visible)
    CANCELLED --> [*]
```

## 2. Descripción de Estados

| Estado | Significado y Acciones Permitidas |
| :--- | :--- |
| `PENDING` | El job está listo para ser recogido por el próximo Worker. |
| `SCHEDULED` | Tarea retenida hasta rebasar la fecha y hora de `run_at`. |
| `PROCESSING`| Worker activo, tupla bloqueada en base de datos. Ningún otro worker puede tocar este job. |
| `RETRY` | Un intento falló. El job regresará a `PROCESSING` una vez que se alcance `next_retry_at`. |
| `COMPLETED` | Éxito. Trabajo auditable en `eth_activity_log`. |
| `FAILED` | El trabajo agotó intentos y se declara difunto (Dead Letter). Requiere revisión de administrador. |
| `CANCELLED` | El workflow fue rechazado o un admin abortó la ejecución prematuramente. |

## 3. Resolución Típica con Aprobaciones (Human-in-the-Loop)

Si una regla ejecuta `CREATE_APPROVAL`:
1. Se genera un workflow pendiente (`eth_approval_workflows`).
2. Una tarea `PENDING` en `eth_job_queue` puede enclavarse temporalmente referenciando la aprobación.
3. El estado de la aprobación impide mutación adicional una vez resuelto.
4. Una vez la decisión humana retorna `APPROVED`, la tarea es inyectada en el hilo principal del negocio o insertada al `eth_job_queue` y procesada casi de inmediato.
5. La cancelación (`REJECTED`) mata la rama asíncrona permanentemente sin ruido.
