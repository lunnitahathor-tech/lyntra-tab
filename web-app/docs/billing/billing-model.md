# 💶 Modelo de Facturación y Billing Canónico

Lyntra OS ha dejado de ser únicamente un orquestador técnico. El Billing Engine es vital para gobernar el consumo de infraestructura. 

## Modelado
- **Planes (`eth_plans`)**: El inventario de ofertas comerciales (Ej: *Enterprise Full Suite*). Definen las cuotas estáticas de acceso.
- **Suscripciones (`eth_subscriptions`)**: Cuando un Plan se le asigna a un Tenant, nace una Subscripción. Esta posee lógica de tiempos (`renewal_date`) y su estado dictamina si la filial tiene acceso.
- **Billing Events (`eth_billing_events`)**: La auditoría inmutable puramente transaccional. Cualquier subida de tier, impago o reajuste de Seats que toque el Backend de Lyntra será disparado aquí mediante la acción de `ACTIVATION` o `DOWNGRADE`.
