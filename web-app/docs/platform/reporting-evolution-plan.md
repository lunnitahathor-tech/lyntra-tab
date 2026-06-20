# 📊 Lyntra OS — Plan de Evolución de Reporting

## 1. Reporting CSV (Implementado)
Se ha creado un motor de exportación CSV seguro y auditable:
- **Engine**: `src/lib/export/csv-engine.ts`
- **API**: `GET /api/export?module={treasury|products|audit}&company_id={id}`
- **Seguridad**: RBAC guard + company isolation + audit trail en cada descarga.
- **Compatibilidad**: UTF-8 BOM para apertura directa en Excel.

### Módulos exportables
| Módulo | Contenido | Columnas |
| :--- | :--- | :--- |
| `treasury` | Cuentas bancarias y saldos | Banco, Cuenta, IBAN, Saldo, Divisa, Estado |
| `products` | Inventario de productos financieros | Nombre, Tipo, Límite, Exposición, Vencimiento |
| `audit` | Log de auditoría (últimos 500) | Fecha, Acción, Detalle, Entidad, Actor |

## 2. Backlog de Reporting
- [ ] Exportación `forecast` (previsiones de flujo por periodo).
- [ ] Exportación `fiscal` (calendario de obligaciones pendientes).
- [ ] Exportación `cierre` (checklist de cierre con estado por ítem).
- [ ] Generación de PDF nativo (sin dependencia de servicio externo).
- [ ] Plantillas ejecutivas pre-configuradas para Board Meetings.
