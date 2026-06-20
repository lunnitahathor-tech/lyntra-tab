# 🏛 LYNTRA OS — ASUNCIONES FINALES DE LANZAMIENTO Y MANTENIMIENTO

## Estado base del sistema
Lyntra OS queda considerado en estado:

- `Live Stable`
- `Enterprise Core Hardened`
- `Audit-Ready`
- `Multi-tenant / Multi-company Governed`
- `Operationally Managed`

Este documento fija las reglas de explotación, mantenimiento, soporte y evolución del sistema a partir del cierre estructural del proyecto.

---

## 1. PRINCIPIOS OPERATIVOS GENERALES

### 1.1. Regla de estabilidad
El core de Lyntra OS no debe modificarse salvo por una de estas razones:
- bug real
- incidencia de seguridad
- inconsistencia de datos
- degradación de rendimiento relevante
- necesidad regulatoria o de compliance
- evolución funcional aprobada y priorizada

### 1.2. Regla de no regresión
Ningún cambio puede desplegarse si compromete:
- multicompany
- RBAC/RLS
- auditoría
- semantic layer
- billing/lifecycle comercial
- automatización/scheduler
- integraciones
- documental
- seguridad endurecida

### 1.3. Regla de trazabilidad
Toda modificación relevante sobre sistema, configuración, plataforma o seguridad debe dejar:
- ticket o referencia
- commit o artefacto asociado
- auditoría si aplica
- validación posterior

---

## 2. OWNERSHIP POR DOMINIO

### 2.1. Gobierno & Maestros
Responsable: catálogo de empresas, usuarios, roles, platform control plane, billing, planes, integraciones maestras, calidad analítica.

### 2.2. Tesorería
Responsable: bancos, cuentas, extractos, posición global, forecast, liquidez, riesgo operativo.

### 2.3. Capital Circulante
Responsable: clientes, proveedores, aging, previsión circulante, incidencias.

### 2.4. Fiscalidad & Compliance
Responsable: calendario fiscal, IVA/IGIC, retenciones, conciliación fiscal, archivo legal.

### 2.5. Cierre & Auditoría
Responsable: checklist de cierre, reconciliaciones, certificación saldos, bitácora operativa.

### 2.6. Operativa
Responsable: kanban, tareas, calendario, chat interno.

### 2.7. Lyntra IA
Responsable: chat experto, reportes IA, alertas predictivas, IA costs (FinOps).

### 2.8. Plataforma / DevOps / Seguridad
Responsable: tenants, entornos, backups, workers, SRE, FinOps quotas, compliance técnico.

---

## 3. POLÍTICA DE CAMBIOS

### 3.1. Tipos de cambio permitidos
1. **Hotfix**: Seguridad, caída servicio, error crítico.
2. **Correctivo normal**: Bug no crítico, rendimientos.
3. **Evolutivo controlado**: Nueva capacidad, extensión de producto.

### 3.2. Prohibiciones (Zero-Tolerance)
- SQL directo en producción sin trace.
- bypass de permisos en Master Branch.
- hardcodes de variables (`NODE_ENV` fallbacks destruidos).

---

## 4. CADENCIA DE MANTENIMIENTOS E INCIDENCIAS

- **P0**: Caídas del core, fugas de tenants (Violación DB Trigger).
- **P1**: Billing bloqueado, Integraciones críticas congeladas, Falla en cálculos de Cierre.
- **P2**: Degradación UX, exports fallidos no bloqueantes.
- **P3**: Tareas de Cosmética.

---

## 5. ESTADO FINAL DECLARADO Y CERTIFICADO
A partir del día de firma de este documento, Lyntra no se "reconstruye". La base arquitectónica Multitenant, RLS y Funcional está cerrada.
El proyecto evoluciona. 
