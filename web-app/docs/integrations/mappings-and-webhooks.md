# 🔀 Transformación de Datos y Webhooks

## Webhooks Reactivos
Mientras que los Syncs agendados son preferidos para lotes contables nocturnos, integraciones como *Transferencias Aprobadas* funcionan como disparadores pasivos:

1. Proveedores apuntan a `api.internal.holding/hooks/v1` en Lyntra.
2. La carga aterriza e inserta rastros en `eth_integration_webhooks`.
3. El Worker engine procesa con idempotencia: bloquea reenvíos del mismo ID evitando colapsar la economía (duplicación de bancos, por ejemplo).

## Mappings
Los clientes ERP externos usualmente varían su dialecto JSON. 
Mediante la entidad `eth_integration_mappings`, puedes persistir reglas dinámicas ("map external_acc to bank_account.iban") abstrayendo tu lógica de negocio del conector de Python/JS que lo manipula, garantizando que el núcleo sigue siendo una Verdad Única.
