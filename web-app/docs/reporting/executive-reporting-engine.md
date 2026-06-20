# 📊 Executive Reporting Engine

El motor de Reportes Ejecutivos de Lyntra OS permite la **generación de PDFs/XLSX** formal, auditable y congelada semánticamente en el tiempo. 

## Arquitectura (PostgreSQL)
1. **`eth_report_templates`**: Catálogo que define qué reportes comerciales existen (Ej: Board Executive). Bloqueado RLS `is_super_admin` para inserción.
2. **`eth_report_runs`**: Cada PDF o Snapshot solicitado se serializa aquí con un `run_id`, referenciando el Storage Bucket o la vista consolidada JSON. El SRE o Directivo podrá re-accederlo por auditoría histórica.

## Generación Segura (`POST /api/reports/generate`)
El Endpoint recibe la solicitud de reporte y cruza activamente:
- El rol del usuario contra los permitidos.
- Su pertenencia al contexto (`activeCompanyId`).
- A partir de aquí extrae los datos canonizando `v_canonical_liquidity` ó FinOps metrics para forzar **una fuente única de verdad** en sintonía con Analytics Web.
