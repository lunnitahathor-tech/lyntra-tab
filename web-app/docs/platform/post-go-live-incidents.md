# 🐞 Lyntra OS - Registro de Incidencias Post-Go-Live

## 1. Incidencias Abiertas

| ID | Prioridad | Módulo | Descripción | Estado |
| :--- | :--- | :--- | :--- | :--- |
| INC-002 | P2 | IA | El resumen del reporte PDF a veces corta frases largas. | 🟠 PENDING |
| INC-003 | P3 | UI | El icono de 'Bancos' en modo oscuro tiene poco contraste. | 🔵 BACKLOG |

## 2. Incidencias Resueltas (Hardening)

| ID | Prioridad | Módulo | Descripción | Resolución |
| :--- | :--- | :--- | :--- | :--- |
| INC-001 | **P1** | RBAC | Staff no podía ver el dashboard individual de su propia empresa. | Corregido `rbac.ts` para incluir 'operational.view' en rol base. |

---
**Criterio de Cierre**: No se puede pasar a 'Stable' con incidencias P1 o P0 abiertas.
