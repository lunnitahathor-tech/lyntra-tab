# 🚩 Reglas de Calidad y Discrepancias (Data Quality Engine)

La salud de los datos en Lyntra OS está cuantificada activamente y genera "Incidentes" o "Anomalías" automáticos registrados en la tabla `eth_dq_incidents`.

## Ecosistema de Reglas

La tabla `eth_dq_rules` almacena patrones y condiciones que los datos deben superar. Cada violación abierta erosiona el *Score de Confianza* global.
- **CRITICAL (-15 pts):** Corrupción severa o fallos de estructura (e.g. Compañías sin moneda base para consolidar tesorería corporativa).
- **WARNING (-5 pts):** Degradación temporal (e.g. Cajas sin conciliación > 30 días, o automatizaciones infinitas sin respuesta).
- **INFO (-2 pts):** Mejoras de consistencia o perfiles de clientes opacos sin taxonomía estructurada.

## Consolidación y Scoring

1. El panel de *Data Quality* inicia con 100 Puntos.
2. Descarta progresivamente el peso de los tickets asignados a tu `company_id`.
3. Determina si el entorno está **Ready for AI** (Score >= 90) o se desaconseja levantar Inteligencia/Dashboards debido a desbalance contable (Score < 90).
