# 🛡️ Lyntra OS — Guía de Administración de Automatizaciones

## 1. Acceso al Módulo

**Ruta**: `/gobierno-maestros/automation`
**Permiso requerido**: `automation.view` (ver) / `automation.manage` (gestionar) / `automation.approve` (aprobar)

## 2. Panel de Control

El módulo presenta 3 pestañas:

### A. Reglas
- Lista de reglas de negocio configuradas para la empresa activa
- Cada regla muestra: nombre, trigger, acción, severidad, estado (activa/inactiva)
- Botón para activar/desactivar reglas individuales
- Las reglas desactivadas no se ejecutan pero se conservan

### B. Aprobaciones
- Flujos de aprobación pendientes y resueltos
- Botones de Aprobar / Rechazar para aprobaciones pendientes
- Una vez resuelta, la aprobación es inmutable (protegida por trigger de BD)

### C. Cola de Trabajos
- Jobs asíncronos pendientes, en proceso, completados o fallidos
- Número de intentos y detalles de error si aplica
- Jobs con backoff exponencial automático (configurable)

## 3. Cómo Disparar una Automatización

### Desde un módulo (código)
```typescript
await fetch('/api/automation/trigger', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        trigger_event: 'BALANCE_BELOW_THRESHOLD',
        company_id: 'uuid-empresa',
        context: { total_balance: 35000 }
    })
});
```

### Desde la API directamente
```bash
POST /api/automation/trigger
Authorization: Bearer <token>
Content-Type: application/json

{
    "trigger_event": "FISCAL_DEADLINE",
    "company_id": "...",
    "context": { "days_remaining": 5 }
}
```

## 4. Aprobaciones — Flujo Humano

Cuando una regla con acción `CREATE_APPROVAL` se dispara:
1. Se crea un registro `PENDING` en `eth_approval_workflows`
2. Se genera una notificación automática (trigger de BD)
3. Un usuario con permiso `automation.approve` puede resolverla
4. Al aprobar/rechazar, queda registrado con `approver_id` + `reason` + `resolved_at`
5. El registro se vuelve inmutable (trigger `trg_approvals_state_guard`)

## 5. Errores y Fallos

- Si una regla falla al ejecutarse, el resultado queda como `FAILED` en el audit log
- Las demás reglas del mismo trigger siguen evaluándose
- Jobs fallidos pasan a `RETRY` si no han agotado `max_attempts`
- Jobs que agotan reintentos pasan a `FAILED` definitivamente
- Notificaciones de tipo `ERROR` se generan automáticamente para jobs fallidos

## 6. Multicompany

- Cada regla pertenece a una empresa específica (`company_id`)
- El engine solo evalúa reglas de la empresa del trigger
- Las acciones generadas (tareas, notificaciones, aprobaciones) heredan el `company_id`
- Un trigger en Empresa A nunca puede crear efectos en Empresa B
- RLS de PostgreSQL actúa como segunda barrera de seguridad

## 7. Límites y Fallbacks

| Aspecto | Límite |
| :--- | :--- |
| Max reintentos de job | 3 (configurable por job) |
| Backoff base | 600s (10min) |
| Backoff máximo | 3600s (1hr) |
| Expiración de aprobación | 48 horas |
| Acciones destructivas | No automatizables (requieren aprobación) |
