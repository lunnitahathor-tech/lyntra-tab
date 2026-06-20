# 🛒 Gestión Práctica de Suscripciones & Planes

## API Endpoints
Los endpoints `/api/billing/plans` exponen los modelos de negocio SaaS que la instancia general de Lyntra OS ha pactado. Para dar de alta a un tenant en un plan específico (y que las validaciones automáticas puedan correr mes a mes), se acude a un `POST` a `/api/billing/subscriptions`. 

Este `POST` posee validación de roles y suplantará cualquier suscripción anterior de manera no destructiva (cambiando su estado a `CANCELLED`) antes de instanciar la de clase `ACTIVE` con las nuevas reglas. 

## Gobernador Comercial
Los Planes definen `included_limits` (e.g. Seats, API Integrations). Al invocar una Suscripción sobre este plan, hereda de facto esas limitaciones.
