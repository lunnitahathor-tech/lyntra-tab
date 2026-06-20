# 🚥 Workflows Documentales y Expedientes

Para que Lyntra OS no termine como un vertedero de carpetas desordenadas, cada archivo debe ser parte de un contexto de negocio, a estos contextos lógicos los definimos como **Expedientes (`eth_doc_expedientes`)**.

## Ciclo de Transición del Documento

El documento no es un actor inmóvil, nace bajo `RECEIVED` (Bandeja de Entrada) y luego evoluciona con las reglas del Tenant:

1. **RECEIVED**: Un conector externo dispara la creación del indexado indicando que un nuevo archivo (ej: extracto de banco vía FTP) ha sido posicionado.
2. **CLASSIFIED / IN_REVIEW**: El archivo obtiene una etiqueta y un alias en el catálogo pero necesita revisión humana funcional.
3. **VALIDATED**: El tesorero o el agente confirmaron su validez.
4. **RETENTION / ARCHIVED**: Expiraron los límites de tiempo caliente, el documento ahora pasa a modo solo-lectura legal.

## Versionado (`eth_doc_versions`)

Evita reemplazos destructivos al transaccionar la URL original. Cada vez que existe una sobre-escritura en OneDrive o SharePoint, un Worker asenta un registro apuntando la transición creando la huella forense en `eth_doc_versions`.
