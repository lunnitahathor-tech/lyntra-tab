# 👮 Guía de Administración Documental (RBAC & Auditoría)

## Seguridad
Cualquier interacción administrativa debe poseer el rol autorizado para `documents.manage` y cualquier lectura recae bajo el parámetro `documents.view`. A su vez, `guardCompanyAccess` blinda toda operación mediante el `company_id`.

## Auditoría Forense Documental Central (`eth_activity_log`)
Un archivo de cierre corporativo es sensible, Lyntra registra de manera transparente acciones cruciales transcribiéndolas al servicio Master Audit:
- Creación de Mapeado (`DOCUMENT_METADATA_CREATED`)
- Configuración de Endpoint Externo (`DOCUMENT_PROVIDER_CREATED`)
- Asignación de Folios y Expedientes (`EXPEDIENTE_CREATED`)

En Lyntra, cada movimiento analítico documental emite la IP, Actor User ID y Time ISO bajo el log global, listo para la extracción si un requerimiento legal o financiero aparece.
