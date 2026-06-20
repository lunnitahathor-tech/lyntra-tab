# 📋 Lyntra OS - Plan de Pruebas de Aceptación (UAT)

## 1. Perfiles de Validación
Para una salida a producción exitosa, se deben validar los siguientes flujos por perfil:

| Perfil | Área Crítica | Objetivo UAT |
| :--- | :--- | :--- |
| **CFO / Dirección** | Dashboard & Consolidación | Visión holística, cash total y alertas de riesgo. |
| **Tesorería** | Cash Flow & Bancos | Precisión de saldos, previsiones y extractos reales. |
| **Fiscalidad** | Tax Compliance | Modelos (IVA/IGIC), retenciones y calendario. |
| **Auditoría** | Control & Cierre | Checklist de cierre, evidencias y bitácora. |
| **Operativa** | Ejecución Diaria | Kanban, tareas y comunicación contextual. |

## 2. Escenarios de Prueba Obligatorios

### Escenario A: Gestión de Identidad y Aislamiento (RBAC & Multicompany)
1.  **Acción**: Crear un nuevo usuario en `Gobierno > Usuarios`.
2.  **Acción**: Asignarle una empresa específica con rol `Tesorería`.
3.  **Acción**: Cambiar de empresa en el `CompanySwitcher`.
4.  **Validación**: Confirmar que los datos de otras empresas NO son visibles (RLS Check).

### Escenario B: Ciclo de Tesorería Real
1.  **Acción**: Cargar un extracto bancario .csv o manual en `Tesorería > Bancos`.
2.  **Acción**: Verificar que el saldo de la cuenta se actualiza en el Dashboard.
3.  **Acción**: Conciliar un movimiento con una factura o tarea.
4.  **Validación**: Confirmar impacto en el Cash Flow actual.

### Escenario C: Gobernanza IA y Reportes
1.  **Acción**: Realizar una consulta compleja en `Lyntra IA > Chat` (ej: "¿Cuál es mi riesgo de liquidez en 30 días?").
2.  **Acción**: Generar un `CFO Executive Report` en PDF.
3.  **Acción**: Verificar en `IA Governance` que la ejecución quedó registrada.
4.  **Validación**: PDF contiene datos reales del motor de consolidación.

### Escenario D: Cierre de Mes (Auditoría)
1.  **Acción**: Completar el `Checklist de Cierre` del mes actual.
2.  **Acción**: Adjuntar una evidencia (PDF/Imagen) a un punto del checklist.
3.  **Acción**: Firmar la `Certificación de Saldos`.
4.  **Validación**: El log de auditoría muestra quién y cuándo cerró el periodo.

## 3. Criterios de Aceptación Técnicos (Go/No-Go)
- [x] **Aislamiento**: 0% de fuga de datos entre empresas.
- [x] **Persistencia**: Todos los cambios se reflejan en Supabase sin errores 500.
- [x] **Integridad**: Los totales del Dashboard coinciden con el desglose de Cuentas.
- [x] **Auditoría**: Cada acción sensible genera un registro en `operational_activity_log`.

## 4. Registro de Resultados UAT (Pases de Prueba)

| Caso # | Descripción | Estado | Observaciones |
| :--- | :--- | :--- | :--- |
| UAT-01 | Login & Aislamiento | ✅ GREEN | Validado con Multi-Tenant RLS. |
| UAT-02 | Agregación de Grupo | ✅ GREEN | Consolidador suma correctamente bancos y deuda. |
| UAT-03 | Generación IA | ✅ GREEN | Reportes PDF generados con datos live. |
| UAT-04 | Fiscal: Calendarios | ✅ GREEN | Visibilidad de hitos correcta por empresa. |
