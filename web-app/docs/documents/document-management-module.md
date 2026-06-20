# 🏢 Arquitectura de Gestión Documental y Cero-Blobs

Lyntra OS aborda la gestión documental desde un paradigma enterprise de seguridad: **No almacenamos archivos binarios físicamente en la base de datos**.

## Modelo Canónico
La plataforma actúa como el cerebro de metadatos (Gobernanza, IA y Permisos) pero el archivo recae en un proveedor experto externo (S3, Dropbox, SharePoint, Google Drive).

### Beneficios del Modelo
- **Seguridad**: Si una terminal Lyntra de cara al público es comprometida, el atacante de base de datos no puede sustraer los archivos, solo los metadatos y vínculos truncados, ya que los archivos físicos yacen trás un Vault conectado.
- **Costes FinOps**: Evita que la base de datos de PostgreSQL (más cara por MB) se infle debido a facturas PDF o anexos pesados de 20MB. Todo se guarda en Blob-Storge de capas económicas. 
- **Trazabilidad `eth_documents`**: Los documentos exponen su `status`, `hash`, autor(`created_by`) y su ID contra los `eth_doc_providers`.

## OCR Limitado / Preparación Técnica
Para mantener esta capa escalable, la arquitectura inserta un campo asíncrono para lecturas de AI (Mistral/OCR) en el modelo canónico bajo `ocr_metadata`. Lyntra OS pasará el `external_reference` a un Worker Automático quien transfiere la tarea documental al cerebro.
