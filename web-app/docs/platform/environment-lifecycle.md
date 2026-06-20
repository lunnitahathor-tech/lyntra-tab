# 🌱 Células de Entorno (Environment Lifecycle)

Por cada `eth_tenant`, Lyntra bifurca arquitecturas de Entorno Técnico `eth_environments`. Esto elimina el solapamiento o la "rotura en producción" porque los entornos inferiores se estropearon.

## STAGING vs PROD
- **STAGING (`is_protected: false`)**: Abierto a testing destructivo. Base para UAT.
- **PROD (`is_protected: true`)**: Reforzado mediante `is_protected`. Las UI correspondientes y las APIs rechazan inyecciones manuales sin un Job Pipeline auditable. La mutación en PROD siempre empujará un log forzoso sobre la bitácora del Tenant Maestro y bloqueará manipulaciones en crudo de tokens.

### Aislamiento De Secretos
Un despliegue Enterprise exige variables referenciadas y enmascaradas. A nivel DB, los entornos evaden exponer URLs internas de Vault o Tokens RAW. Cada `Environment` porta sus variables intrínsecas a nivel código mediante Serverless Edge Configs externos. Lyntra Database no aloja secretos planos jamás.
