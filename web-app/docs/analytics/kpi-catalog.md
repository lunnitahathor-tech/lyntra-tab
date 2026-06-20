# 📊 Catálogo Canónico de KPIs

El Catálogo sirve para indexar qué significa cada KPI oficialmente dentro de la compañía, evitando interpretaciones libres.

## KPIs Maestros Actuales

| KPI Code           | Nombre Funcional         | Dominio          | Naturaleza | Owner              | Descripción |
| :---               | :---                     | :---             | :---       | :---               | :---        |
| **KPI_LIQ_TOTAL**  | Liquidez Total           | Treasury         | REAL       | Treasury Module    | Suma estricta de saldos bancarios activos, excluyendo posiciones canceladas. |
| **KPI_AUTO_COST**  | Coste Operacional Motor  | Automation / SRE | ESTIMATED  | SRE / System       | Coste mensual proxy derivado del total de workers por un precio base indexado. |

La gestión y visualización de este listado se sirve dinámicamente desde el motor de calidad analítica en `/gobierno-maestros/data-quality`.
