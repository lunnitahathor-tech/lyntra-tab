# 🔌 Integration Framework (Nexus)

Lyntra OS ha sido estructurado para vivir en ecosistemas Enterprise, no como un sistema monolítico aislado. Para lograrlo, dependemos de integraciones externas.

## Modelo Canónico (Hub Central)
Todas las interacciones de sincronización fluyen por PostgreSQL antes de impactar los módulos:
1. **eth_integrations:** Controla qué proveedores (ERP, Banking, CRM) conectan qué flujos contra qué *compañía*. (Multicompany Support Riguroso).
2. **eth_integration_sync_logs:** Actúa como el historial auditable universal. Si falla un script manual, o un Job en el Schedule arrastra 40 facturas, la anomalía y su latencia (`latency_ms`) queda reflejada aquí.

## Sincronización
La plataforma abandona los scripts estáticos. El Job Manager que desarrollaste lanza ejecuciones basándose en cronogramas u operaciones reactivas, llamando a `/api/integrations/sync` para gobernar un endpoint unificado de reportes.
