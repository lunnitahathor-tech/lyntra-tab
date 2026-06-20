# 🔄 Lyntra OS - Plan de Rollback

## 1. Criterios de Disparo (Rollback Trigger)
Se ejecutará rollback total si tras el despliegue se detecta:
- Fuga de datos entre empresas (Multicompany breach).
- Inaccesibilidad total al sistema (Error 500 general).
- Pérdida de integridad en saldos bancarios o deudas.
- Fallo masivo en las políticas RLS.

## 2. Procedimiento de Reversión (Orden de Ejecución)

### Paso A: Frontend & Edge
1.  **Revertir Commit**: `git revert HEAD` o despliegue de la versión anterior en AWS/Vercel.
2.  **Invalidar Caché**: Purgar la caché global para asegurar que los usuarios no ven el código roto.

### Paso B: Backend & Base de Datos
1.  **Snapshot Restore**: Si hubo cambios destructivos en el esquema, restaurar el último Snapshot de Supabase (Point-in-Time Recovery).
2.  **Migrations Rollback**: Si el cambio fue ligero, aplicar `supabase migration list` y revertir la última.

### Paso C: Datos Críticos
1.  **Preservación**: Si se generaron datos en el intervalo de error, extraerlos a un CSV antes de la restauración total si es posible.

## 3. Checklist Post-Rollback
- [ ] Confirmar acceso con usuario Admin.
- [ ] Verificar que los balances coinciden con el estado previo al despliegue.
- [ ] Validar que las integraciones bancarias siguen conectadas.

---
**Responsable Técnico**: SRE Lead / CTO
**Tiempo Estimado de Recuperación (RTO)**: 15 minutos.
