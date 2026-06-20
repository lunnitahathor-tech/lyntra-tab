-- ==========================================
-- BRAIN IA - 07_MESSAGE_ATTACHMENTS
-- ==========================================
-- Objetivo: Registrar adjuntos asociados a mensajes, soportando tanto storage interno como proveedores/documentos externos.

create table if not exists public.brain_message_attachments (
    id uuid primary key default gen_random_uuid(),

    message_id uuid not null,
    file_name text not null,
    
    mime_type text null,
    file_size bigint null,
    
    storage_provider text not null default 'SUPABASE',
    storage_bucket text null,
    storage_path text null,
    
    external_document_id uuid null,
    
    uploaded_by uuid null,
    
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),

    constraint brain_message_attachments_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_message_attachments_user_fk
        foreign key (uploaded_by)
        references public.eth_users(id)
        on delete set null,

    -- Check básico de proveedores conocidos (extensible a futuro)
    constraint brain_message_attachments_provider_chk
        check (
            storage_provider in (
                'SUPABASE', 'GOOGLE_DRIVE', 'ONEDRIVE', 'SHAREPOINT', 
                'DROPBOX', 'SYNOLOGY', 'NEXTCLOUD', 'S3', 'MINIO', 
                'WEBDAV', 'SFTP', 'EXTERNAL'
            )
        )
);

comment on table public.brain_message_attachments is
'Conecta el chat con archivos físicos y referencias documentales externas.';

comment on column public.brain_message_attachments.storage_provider is
'Proveedor de almacenamiento originario. Define cómo el frontend y backend deben resolver la URL o descarga del adjunto.';

comment on column public.brain_message_attachments.external_document_id is
'Referencia cruzada a sistema documental externo o gestor interno, sin Foreign Key rígida para evitar acoplamiento temprano.';

comment on column public.brain_message_attachments.metadata is
'Metadatos extra extendibles: miniatura, URL firmada, flags de preview, estado de escaneo antivirus, etc.';

comment on column public.brain_message_attachments.uploaded_by is
'Usuario que subió o vinculó el archivo. Nullable para soportar adjuntos generados por sistema (exportaciones automáticas) o la IA.';
