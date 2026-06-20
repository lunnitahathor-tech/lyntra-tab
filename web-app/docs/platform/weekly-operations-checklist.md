# 🏥 Checklist Semanal de Operación (SRE)

**Responsable:** Platform Engineer / SRE  
**Cadencia:** Semanal (Viernes 10:00 CET)

## 1. 🌐 Core & Seguridad
- [ ] Revisión del Posture Score en Dashboard (`/plataforma-devops/security`).
- [ ] Revisión de `eth_activity_log` en busca de eventos `DENIED` anómalos (Intentos de salto de Tenant).
- [ ] Validación de caducidad y rotación de API Keys (Bancos, OCR, Webhooks).

## 2. ⚙️ Automatización (Motor Asíncrono)
- [ ] Verificación de Cola General (No debe haber >50 Jobs `PENDING` estancados).
- [ ] Limpieza y análisis de la Dead-Letter Queue (Jobs `FAILED` que agotaron retries).
- [ ] Validación de que los CRON Schedulers están publicando correctamente los jobs recurrentes diarios.

## 3. 🔌 Integraciones & Sync
- [ ] Verificación en `eth_integrations` de proveedores marcados con status `ERROR`.
- [ ] Comprobar latencias inusuales en Webhooks Financieros (e.g. GoCardless/Plaid/Stripe).

## 4. 🛒 FinOps & IA y Comercial
- [ ] Alertas de Consumo IA: Revisar tenants cercanos al 80% del límite contractual de tokens en `eth_finops_quotas`.
- [ ] Licencias Enterprise: Validar tenants que superan sus `seats_used` contra su contrato `eth_subscriptions` e iniciar downgrade/upgrade o bloqueo `PAST_DUE`.

## 5. 🗄️ Entornos y BD
- [ ] Revisar estado de Backup Automático `(eu-west-1 AWS Supabase)`.
- [ ] Snapshot manual pre-fin de semana de Datos críticos y Reglas Semánticas.
