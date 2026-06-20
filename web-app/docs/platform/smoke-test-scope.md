# 💨 SRE Smoke Test Scope

**Referencia de Script:** `tests/e2e/platform/platform-smoke.spec.ts`

La suite transversal aborda los mínimos vitales obligatorios (P0) que garantizan que el sistema no está en estado Broken tras cada *Continuous Deployment* o Hotfix transaccional.

1. **Authentication Tunnel**: Valida que la sesión del Contexto y Cookies logran resolver una Identidad persistente a través del `Layout`. Requisito indispensable.
2. **Platform & Billing Visibility**: Valida que las tablas maestras Core pueden montar a tiempo real la renderización del Saas Model.
3. **Módulos Críticos Específicos:** Asegura la operatividad de Tableros, Tesorería, Capital Circulante y Dashboard Operacional SRE de Motor Asíncrono.
4. **Resilience**: Se corre con timeout largo predeterminado para aceptar picos transitorios tras reinicios de Node (Cold start).
