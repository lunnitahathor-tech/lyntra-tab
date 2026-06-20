# 🚑 Runbooks de Recuperación & Integraciones Caídas

Las integraciones son frágiles. Este Runbook define los estándares de actuación si el nodo pierde estatus.

## Escenario: "Sync Error" Transaccional
- **Alerta Ocurrida**: Panel de "Última Sync" en Integraciones marca estado ERROR. O latencia inusual (>3,000ms constante).
- **Acción**: Interceptar API log de Integraciones (`/api/integrations/sync`), leer `error_details` desde la base de datos de auditoría temporal, constatar en KMS si las credenciales espiraron.
- **Botón de Recuperación**: Click en *Sync Now* disparando evento `MANUAL_RECOVERY` forzando el reproceso de lotes caídos o truncados. (Implementación real ya codificada).

## Escenario: Fuga Multicompany Detectada (Aislamiento Comprometido)
- **Evento**: Un webhook en proceso ERP mezcla balances.
- **Acción Inmediata**: Dirigirse desde Perfil Administrador y alternar la integración individual afectada de ACTIVE a PAUSED. Esto inhibe procesamientos adicionales mientras los administradores revocan tokens. Lyntra RBAC protegerá a las terminales cruzadas de verse afectadas.
