# 🚑 Runbooks de Alteración del Ciclo Comercial

Este protocolo asegura interacciones manuales sin corromper el contrato del Lyntra SaaS.

## Runbook: Falta de Pago o "Past Due"
- **Acción**: Ante una notificación de impago del hub financiero, el operador Lyntra modifica el status del Tenant en la API de *Plataforma* a `GRACE`.
- **Efecto Plataforma**: Las cuotas API no transaccionales se cierran. Solo operarán capacidades contables críticas. 

## Runbook: Tenant Exceeding Quota Manualmente (Grace Override)
Ocasionalmente, un cliente de grado Enterprise necesitará rebasar su contrato de licenciamiento "Seat limits" durante grandes fusiones M&A.
- **Acción Temporal**: Inyección temporal de seats bajo add-ons o sobre-escribiendo manualmente (con rol "SuperAdmin" Global) el valor de su `seats_limit` en `eth_subscriptions` sin requerir nuevo pago instantáneo, quedando en el Audit log el Override mediante evento `EXCEED_QUOTA`.
