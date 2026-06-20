# BANK_RECONCILIATION — especificación (copiada de patrones reales)

## Estados
- pending / suggested / confirmed / exception / investigating

## Checks por movimiento
- check_contabilizado (tick)
- check_pagado_inforcee (tick cuando aplique)

## Scoring (automatización segura)
- referencia exacta: +50
- IBAN/contraparte: +30
- importe exacto: +20
- fecha dentro de ventana: +10
Umbrales:
- >=70: auto-confirmed
- 40–69: suggested
- <40: exception

## Edge cases obligatorios
- comisiones bancarias (incl. comisiones en conciliar)
- devoluciones / chargebacks
- traspasos entre cuentas (y entre empresas)
- préstamos/pólizas/intereses/amortizaciones
- nóminas y pagos masivos
- remesas: 1 pago ↔ N facturas
- pagos/cobros parciales
- duplicados de importación (dedupe sin borrar histórico)
