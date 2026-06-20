-- ==========================================
-- BRAIN IA ENTERPRISE SCHEMA (BUNDLED)
-- ==========================================


-- === FILE: 00_brain_foundation.sql ===

-- ==========================================
-- BRAIN IA - 00_FOUNDATION
-- ==========================================
-- Objetivo: Crear extensiones necesarias y todos los tipos ENUM
-- que darán robustez al modelo de datos del módulo Brain IA.

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
-- Nota: Usamos bloques DO para crear ENUMs de forma idempotente (segura si ya existen)

DO $$ BEGIN
    CREATE TYPE public.brain_thread_type AS ENUM (
        'DIRECT',
        'GROUP',
        'CHANNEL',
        'ENTITY_ROOM',
        'AI_SESSION',
        'HYBRID'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_member_role AS ENUM (
        'OWNER',
        'ADMIN',
        'MODERATOR',
        'MEMBER',
        'READONLY'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_message_type AS ENUM (
        'TEXT',
        'FILE',
        'SYSTEM',
        'AI',
        'ALERT',
        'SNAPSHOT',
        'ACTION',
        'ENTITY_REF'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_delivery_channel AS ENUM (
        'WHATSAPP',
        'TELEGRAM',
        'EMAIL',
        'WEBHOOK'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_delivery_status AS ENUM (
        'PENDING',
        'SENT',
        'DELIVERED',
        'READ',
        'FAILED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_ai_run_status AS ENUM (
        'PENDING',
        'PROCESSING',
        'COMPLETED',
        'FAILED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_notification_type AS ENUM (
        'MENTION',
        'NEW_MESSAGE',
        'THREAD_INVITE',
        'THREAD_ARCHIVED',
        'AI_ANALYSIS_READY',
        'SNAPSHOT_DELIVERED',
        'ACTION_REQUIRED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

-- 3. COMENTARIOS DE ESQUEMA (Documentación en BD)
COMMENT ON TYPE public.brain_thread_type IS 'Tipos de conversaciones soportadas por el módulo Brain IA.';
COMMENT ON TYPE public.brain_member_role IS 'Niveles de permisos dentro de un hilo específico de Brain IA.';
COMMENT ON TYPE public.brain_message_type IS 'Clasificación del contenido del mensaje para renderizado en UI.';



-- === FILE: 01_brain_threads.sql ===

-- ==========================================
-- BRAIN IA - 01_THREADS
-- ==========================================
-- Conversaciones principales de Brain IA: directos, grupos, canales, entity rooms, sesiones IA e hilos híbridos.

create table if not exists public.brain_threads (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    group_id uuid null,

    thread_type public.brain_thread_type not null,

    title text null,
    slug text null,
    description text null,

    linked_entity_type text null,
    linked_entity_id uuid null,

    created_by uuid not null,

    is_private boolean not null default true,
    is_archived boolean not null default false,
    is_locked boolean not null default false,

    last_message_at timestamptz null,
    archived_at timestamptz null,
    locked_at timestamptz null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint brain_threads_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_threads_created_by_fk
        foreign key (created_by)
        references public.eth_users(id)
        on delete restrict,

    constraint brain_threads_linked_entity_pair_chk
        check (
            (linked_entity_type is null and linked_entity_id is null)
            or
            (linked_entity_type is not null and linked_entity_id is not null)
        ),

    constraint brain_threads_entity_room_requires_entity_chk
        check (
            thread_type <> 'ENTITY_ROOM'
            or
            (linked_entity_type is not null and linked_entity_id is not null)
        ),

    constraint brain_threads_title_required_by_type_chk
        check (
            thread_type not in ('GROUP', 'CHANNEL', 'ENTITY_ROOM')
            or
            (title is not null and btrim(title) <> '')
        ),

    constraint brain_threads_slug_not_blank_chk
        check (
            slug is null or btrim(slug) <> ''
        ),

    constraint brain_threads_archived_at_consistency_chk
        check (
            (is_archived = false and archived_at is null)
            or
            (is_archived = true)
        ),

    constraint brain_threads_locked_at_consistency_chk
        check (
            (is_locked = false and locked_at is null)
            or
            (is_locked = true)
        )
);

comment on table public.brain_threads is
'Conversaciones principales de Brain IA: directos, grupos, canales, entity rooms, sesiones IA e hilos híbridos.';

comment on column public.brain_threads.thread_type is
'Tipo funcional del thread: DIRECT, GROUP, CHANNEL, ENTITY_ROOM, AI_SESSION o HYBRID.';

comment on column public.brain_threads.linked_entity_type is
'Tipo de entidad de negocio vinculada al thread cuando aplica, especialmente en ENTITY_ROOM.';

comment on column public.brain_threads.linked_entity_id is
'UUID de la entidad de negocio vinculada al thread cuando aplica.';

comment on column public.brain_threads.is_private is
'Indica si el thread requiere membresía explícita o reglas específicas de visibilidad.';



-- === FILE: 02_brain_thread_members.sql ===

-- ==========================================
-- BRAIN IA - 02_THREAD_MEMBERS
-- ==========================================
-- Controla pertenencia, rol, permisos y estado individual del hilo.

create table if not exists public.brain_thread_members (
    id uuid primary key default gen_random_uuid(),

    thread_id uuid not null,
    user_id uuid not null,

    member_role public.brain_member_role not null default 'MEMBER',

    joined_at timestamptz not null default now(),
    invited_by uuid null,

    muted_until timestamptz null,

    is_pinned boolean not null default false,
    is_archived boolean not null default false,
    archived_at timestamptz null,

    last_read_message_id uuid null,
    last_read_at timestamptz null,

    can_post boolean not null default true,
    can_upload boolean not null default true,
    can_invite boolean not null default false,

    is_active boolean not null default true,
    removed_at timestamptz null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint brain_thread_members_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_thread_members_user_fk
        foreign key (user_id)
        references public.eth_users(id)
        on delete cascade,

    constraint brain_thread_members_invited_by_fk
        foreign key (invited_by)
        references public.eth_users(id)
        on delete set null,

    constraint brain_thread_members_thread_user_uk
        unique (thread_id, user_id),

    constraint brain_thread_members_archived_at_consistency_chk
        check (
            (is_archived = false and archived_at is null)
            or
            (is_archived = true)
        ),

    constraint brain_thread_members_removed_at_consistency_chk
        check (
            (is_active = true and removed_at is null)
            or
            (is_active = false)
        )
);

comment on table public.brain_thread_members is
'Membresías de usuarios en threads de Brain IA. Controla pertenencia, rol, permisos y estado individual del hilo.';

comment on column public.brain_thread_members.member_role is
'Rol del usuario dentro del thread: OWNER, ADMIN, MODERATOR, MEMBER o READONLY.';

comment on column public.brain_thread_members.last_read_message_id is
'Último mensaje leído por el usuario dentro del thread. Se deja sin FK inicial para evitar acoplamiento temprano.';

comment on column public.brain_thread_members.can_post is
'Permite publicar mensajes en el thread.';

comment on column public.brain_thread_members.can_upload is
'Permite adjuntar archivos en el thread.';

comment on column public.brain_thread_members.can_invite is
'Permite invitar o añadir otros miembros al thread.';

comment on column public.brain_thread_members.is_archived is
'Archivado individual del thread para este usuario, no archivado global del hilo.';



-- === FILE: 03_brain_messages.sql ===

-- ==========================================
-- BRAIN IA - 03_MESSAGES
-- ==========================================
-- Objetivo: Crear la tabla principal de mensajes de Brain IA.

create table if not exists public.brain_messages (
    id uuid primary key default gen_random_uuid(),

    thread_id uuid not null,
    sender_user_id uuid null,

    message_type public.brain_message_type not null,

    body text null,
    body_plain text null,

    parent_message_id uuid null,
    reply_count integer not null default 0,

    metadata jsonb not null default '{}'::jsonb,

    is_edited boolean not null default false,
    edited_at timestamptz null,
    
    deleted_at timestamptz null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint brain_messages_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_messages_sender_fk
        foreign key (sender_user_id)
        references public.eth_users(id)
        on delete set null,

    constraint brain_messages_parent_fk
        foreign key (parent_message_id)
        references public.brain_messages(id)
        on delete set null,

    constraint brain_messages_reply_count_chk
        check (reply_count >= 0),

    constraint brain_messages_edited_at_consistency_chk
        check (
            (is_edited = false and edited_at is null)
            or
            (is_edited = true)
        )
);

comment on table public.brain_messages is
'Tabla principal de mensajes de Brain IA. Soporta texto libre, sistema, IA, respuestas, y referencias/payloads estructurados.';

comment on column public.brain_messages.sender_user_id is
'Usuario autor del mensaje. Nullable para permitir mensajes de sistema, IA o mantención de huérfanos históricos.';

comment on column public.brain_messages.message_type is
'Tipología funcional del mensaje: TEXT, FILE, SYSTEM, AI, ALERT, SNAPSHOT, ACTION, ENTITY_REF.';

comment on column public.brain_messages.body is
'Contenido principal renderizable. Nullable porque en algunos casos (ACTION, ENTITY_REF) la información visual puede vivir completamente en metadata.';

comment on column public.brain_messages.metadata is
'Payload estructurado crucial para tarjetas de la IA, botones de acción sugerida, datos de negocio y referencias a entidades.';

comment on column public.brain_messages.parent_message_id is
'Permite hilos conversacionales (replies). fk hacia brain_messages con ON DELETE SET NULL para no arrastrar destrucción en cascada.';

comment on column public.brain_messages.deleted_at is
'Mecanismo de borrado lógico (soft-delete). Mantiene la trazabilidad y evita romper referencias de la base de datos o el frontend.';



-- === FILE: 04_brain_message_mentions.sql ===

-- ==========================================
-- BRAIN IA - 04_MESSAGE_MENTIONS
-- ==========================================
-- Objetivo: Registrar de forma explícita cuándo un mensaje menciona a un usuario.

create table if not exists public.brain_message_mentions (
    id uuid primary key default gen_random_uuid(),

    message_id uuid not null,
    mentioned_user_id uuid not null,
    mentioned_by_user_id uuid null,

    mention_type text not null default 'DIRECT',

    created_at timestamptz not null default now(),
    read_at timestamptz null,

    constraint brain_message_mentions_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_message_mentions_user_fk
        foreign key (mentioned_user_id)
        references public.eth_users(id)
        on delete cascade,

    constraint brain_message_mentions_by_user_fk
        foreign key (mentioned_by_user_id)
        references public.eth_users(id)
        on delete set null,

    constraint brain_message_mentions_type_chk
        check (mention_type in ('DIRECT', 'ROLE', 'TEAM', 'AI'))
);

comment on table public.brain_message_mentions is
'Menciones explícitas a usuarios dentro de mensajes. Base para notificaciones y centro de pendientes.';

comment on column public.brain_message_mentions.mentioned_by_user_id is
'Usuario emisor de la mención. Nullable para soportar menciones automáticas o del sistema.';

comment on column public.brain_message_mentions.mention_type is
'Clasificación de la mención: DIRECT, ROLE, TEAM, AI.';



-- === FILE: 05_brain_message_reads.sql ===

-- ==========================================
-- BRAIN IA - 05_MESSAGE_READS
-- ==========================================
-- Objetivo: Registrar lecturas explícitas de mensajes y analítica de engagement.

create table if not exists public.brain_message_reads (
    id uuid primary key default gen_random_uuid(),

    thread_id uuid not null,
    message_id uuid not null,
    user_id uuid not null,

    read_at timestamptz not null default now(),
    created_at timestamptz not null default now(),

    constraint brain_message_reads_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_message_reads_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_message_reads_user_fk
        foreign key (user_id)
        references public.eth_users(id)
        on delete cascade,

    -- Previene duplicados: un usuario lee un mensaje una vez (la primera)
    constraint brain_message_reads_message_user_uk
        unique (message_id, user_id)
);

comment on table public.brain_message_reads is
'Trazabilidad fina de lecturas a nivel de mensaje (visto por). Útil para auditorías enterprise y confirmaciones de lectura.';

comment on column public.brain_message_reads.thread_id is
'Desnormalizado por rendimiento para filtrado rápido por hilo.';



-- === FILE: 06_brain_message_reactions.sql ===

-- ==========================================
-- BRAIN IA - 06_MESSAGE_REACTIONS
-- ==========================================
-- Objetivo: Permitir reacciones ligeras tipo IM sin ensuciar el timeline conversacional.

create table if not exists public.brain_message_reactions (
    id uuid primary key default gen_random_uuid(),

    message_id uuid not null,
    user_id uuid not null,

    -- Podría usarse un ENUM si se desea restringir las reacciones, pero text es estándar para emojis Unicode.
    reaction text not null,

    created_at timestamptz not null default now(),

    constraint brain_message_reactions_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_message_reactions_user_fk
        foreign key (user_id)
        references public.eth_users(id)
        on delete cascade,

    -- Un usuario no puede dar la misma reacción múltiples veces al mismo mensaje
    constraint brain_message_reactions_unique_chk
        unique (message_id, user_id, reaction)
);

comment on table public.brain_message_reactions is
'Reacciones (emojis o texto corto) a mensajes individuales para UX moderno tipo chat.';

comment on column public.brain_message_reactions.reaction is
'Emoji Unicode o cadena corta representativa de la reacción.';



-- === FILE: 07_brain_message_attachments.sql ===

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



-- === FILE: 08_brain_linked_entities.sql ===

-- ==========================================
-- BRAIN IA - 08_LINKED_ENTITIES
-- ==========================================
-- Objetivo: Vincular threads o mensajes de Brain IA de forma polimórfica con entidades reales del ERP (Lyntra).

create table if not exists public.brain_linked_entities (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    
    thread_id uuid null,
    message_id uuid null,
    
    entity_type text not null,
    entity_id uuid not null,
    
    relation_type text not null default 'REFERENCE',
    
    created_by uuid null,
    
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),

    constraint brain_linked_entities_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_linked_entities_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_linked_entities_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_linked_entities_user_fk
        foreign key (created_by)
        references public.eth_users(id)
        on delete set null,

    -- Asegurar que al menos mapea el vínculo a un hilo o a un mensaje
    constraint brain_linked_entities_target_chk
        check (thread_id is not null or message_id is not null),

    -- Checks básicos extensibles de tipologías
    constraint brain_linked_entities_entity_type_chk
        check (
            entity_type in (
                'company', 'bank_account', 'bank_movement', 'forecast', 
                'forecast_snapshot', 'alert', 'reconciliation_case', 
                'payment', 'collection', 'task', 'document', 'dossier', 
                'incident', 'workflow', 'user'
            )
        ),
        
    constraint brain_linked_entities_relation_type_chk
        check (
            relation_type in (
                'REFERENCE', 'SOURCE', 'CONTEXT', 
                'PRIMARY', 'COMMENTARY', 'SYSTEM'
            )
        )
);

comment on table public.brain_linked_entities is
'Vinculación polimórfica entre el chat y el negocio (ERP Lyntra). Convierte a Brain IA en el centro operativo.';

comment on column public.brain_linked_entities.entity_type is
'Tipo de entidad referenciada (account, alert, payment, etc.). Se usa texto con check para evitar enum cerrado prematuro.';

comment on column public.brain_linked_entities.relation_type is
'Naturaleza del vínculo: REFERENCE, SOURCE, PRIMARY, COMMENTARY, SYSTEM, etc.';

comment on column public.brain_linked_entities.metadata is
'Metadatos útiles para la UI: label visual, path de navegación, flags auto-generados o mini resumen.';



-- === FILE: 09_brain_notifications_bridge.sql ===

-- ==========================================
-- BRAIN IA - 09_NOTIFICATIONS_BRIDGE
-- ==========================================
-- Objetivo: Registro puente de eventos notificables generados por Brain IA, para trazabilidad y sincronización con el sistema global.

create table if not exists public.brain_notification_events (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    message_id uuid null,
    target_user_id uuid not null,

    notification_type text not null,
    
    title text not null,
    body text null,
    payload jsonb not null default '{}'::jsonb,

    is_read boolean not null default false,
    created_at timestamptz not null default now(),
    read_at timestamptz null,

    delivered_to_eth_notifications boolean not null default false,
    delivered_at timestamptz null,

    constraint brain_notification_events_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_notification_events_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_notification_events_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_notification_events_user_fk
        foreign key (target_user_id)
        references public.eth_users(id)
        on delete cascade,

    -- Checks funcionales
    constraint brain_notification_events_type_chk
        check (
            notification_type in (
                'MENTION', 'REPLY', 'THREAD_INVITE', 'THREAD_LOCKED',
                'SNAPSHOT_READY', 'AI_ALERT', 'EXTERNAL_DELIVERY', 'ENTITY_ACTIVITY'
            )
        )
);

comment on table public.brain_notification_events is
'Tabla puente para eventos notificables originados en Brain IA. Sirve de fuente para synchronización con el sistema global eth_notifications.';

comment on column public.brain_notification_events.delivered_to_eth_notifications is
'Marca técnica que indica si el evento ya fue propagado (ej. vía trigger o job) a la bandeja global del ERP.';



-- === FILE: 10_brain_presence_state.sql ===

-- ==========================================
-- BRAIN IA - 10_PRESENCE_STATE
-- ==========================================
-- Objetivo: Guardar presencia y estado del usuario, adicional a Supabase Presence, para persistencia y analítica cruzada.

create table if not exists public.brain_presence_state (
    user_id uuid not null,
    company_id uuid not null,
    
    status text not null default 'OFFLINE',
    
    last_seen_at timestamptz not null default now(),
    current_thread_id uuid null,
    
    updated_at timestamptz not null default now(),

    primary key (user_id, company_id),

    constraint brain_presence_state_user_fk
        foreign key (user_id)
        references public.eth_users(id)
        on delete cascade,

    constraint brain_presence_state_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_presence_state_thread_fk
        foreign key (current_thread_id)
        references public.brain_threads(id)
        on delete set null,

    constraint brain_presence_state_status_chk
        check (status in ('ONLINE', 'AWAY', 'BUSY', 'OFFLINE'))
);

comment on table public.brain_presence_state is
'Estado de presencia persistente por usuario y empresa en Brain IA. Permite consultas analíticas o saber última vez online aunque el websocket esté desconectado.';



-- === FILE: 11_brain_pinned_items.sql ===

-- ==========================================
-- BRAIN IA - 11_PINNED_ITEMS
-- ==========================================
-- Objetivo: Permitir fijar conversaciones (favoritos) y mensajes clave.

-- 11.A Pinned Threads (Favoritos / Hilos Destacados Globales)
-- NOTA: is_pinned personal ya existe en brain_thread_members. Esta tabla es para fijar a nivel de EMPRESA o GRUPO.
create table if not exists public.brain_pinned_threads (
    id uuid primary key default gen_random_uuid(),
    
    company_id uuid not null,
    thread_id uuid not null,
    
    pinned_by uuid not null,
    pinned_at timestamptz not null default now(),
    
    metadata jsonb not null default '{}'::jsonb,

    constraint brain_pinned_threads_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,
        
    constraint brain_pinned_threads_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete cascade,
        
    constraint brain_pinned_threads_user_fk
        foreign key (pinned_by) references public.eth_users(id) on delete cascade,
        
    constraint brain_pinned_threads_unique_chk
        unique (company_id, thread_id)
);

comment on table public.brain_pinned_threads is 'Hilos fijados a nivel global (destacados de la empresa o canal). El fijado personal vive en brain_thread_members.is_pinned.';


-- 11.B Pinned Messages (Mensajes Clave dentro de un Thread)
create table if not exists public.brain_pinned_messages (
    id uuid primary key default gen_random_uuid(),
    
    thread_id uuid not null,
    message_id uuid not null,
    
    pinned_by uuid not null,
    pinned_at timestamptz not null default now(),
    
    metadata jsonb not null default '{}'::jsonb,

    constraint brain_pinned_msgs_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete cascade,
        
    constraint brain_pinned_msgs_message_fk
        foreign key (message_id) references public.brain_messages(id) on delete cascade,
        
    constraint brain_pinned_msgs_user_fk
        foreign key (pinned_by) references public.eth_users(id) on delete cascade,
        
    constraint brain_pinned_msgs_unique_chk
        unique (thread_id, message_id)
);

comment on table public.brain_pinned_messages is 'Mensajes fijados dentro de un hilo específico.';



-- === FILE: 12_brain_channel_settings.sql ===

-- ==========================================
-- BRAIN IA - 12_CHANNEL_SETTINGS
-- ==========================================
-- Objetivo: Configurar el comportamiento fino y políticas de canales o entity rooms.

create table if not exists public.brain_channel_settings (
    thread_id uuid primary key,
    
    posting_policy text not null default 'ANYONE',
    upload_policy text not null default 'ANYONE',
    
    ai_enabled boolean not null default true,
    external_delivery_enabled boolean not null default false,
    
    retention_days integer null,
    
    allow_reactions boolean not null default true,
    allow_threads boolean not null default true,
    allow_member_invites boolean not null default false,
    
    metadata jsonb not null default '{}'::jsonb,
    
    updated_by uuid not null,
    updated_at timestamptz not null default now(),

    constraint brain_channel_settings_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete cascade,
        
    constraint brain_channel_settings_user_fk
        foreign key (updated_by) references public.eth_users(id) on delete restrict,

    constraint brain_channel_settings_posting_chk
        check (posting_policy in ('ANYONE', 'ADMIN_ONLY', 'READ_ONLY')),

    constraint brain_channel_settings_upload_chk
        check (upload_policy in ('ANYONE', 'ADMIN_ONLY', 'READ_ONLY')),
        
    constraint brain_channel_settings_retention_chk
        check (retention_days is null or retention_days > 0)
);

comment on table public.brain_channel_settings is 'Configuraciones avanzadas ligadas a hilos de tipo CHANNEL o ENTITY_ROOM. (No suelen aplicar a directos).';
comment on column public.brain_channel_settings.posting_policy is 'Quien puede escribir globalmente en el canal: ANYONE, ADMIN_ONLY, READ_ONLY.';
comment on column public.brain_channel_settings.ai_enabled is 'Si la IA de Brain tiene permiso para escuchar y auto-responder en este canal.';
comment on column public.brain_channel_settings.retention_days is 'Días de retención para limpieza automática. Null = ilimitado.';



-- === FILE: 13_brain_ai_runs.sql ===

-- ==========================================
-- BRAIN IA - 13_AI_RUNS
-- ==========================================
-- Objetivo: Registrar las ejecuciones de IA para auditar prompts, tokens (futuro) y contextos.

create table if not exists public.brain_ai_runs (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    message_id uuid null,
    
    requested_by uuid not null,
    
    run_type text not null,
    
    prompt text not null,
    input_context jsonb not null default '{}'::jsonb,
    
    output_summary text null,
    output_payload jsonb null,
    
    status text not null default 'PENDING',
    error_message text null,
    
    created_at timestamptz not null default now(),
    completed_at timestamptz null,

    constraint brain_ai_runs_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_ai_runs_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_ai_runs_message_fk
        foreign key (message_id) references public.brain_messages(id) on delete set null,

    constraint brain_ai_runs_user_fk
        foreign key (requested_by) references public.eth_users(id) on delete set null,

    constraint brain_ai_runs_type_chk
        check (run_type in ('SUMMARY', 'RISK_ANALYSIS', 'FORECAST_EXPLAIN', 'SNAPSHOT_GENERATION', 'ACTION_EXTRACTION', 'DOCUMENT_SUMMARY')),
        
    constraint brain_ai_runs_status_chk
        check (status in ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'))
);

comment on table public.brain_ai_runs is 'Auditoría de ejecuciones de IA de Brain, rastreando inferencias, estado, prompts exactos y payloads.';
comment on column public.brain_ai_runs.run_type is 'Propósito de la inferencia (SUMMARY, RISK_ANALYSIS, etc).';
comment on column public.brain_ai_runs.status is 'Estado del job de IA.';



-- === FILE: 14_brain_snapshots.sql ===

-- ==========================================
-- BRAIN IA - 14_SNAPSHOTS
-- ==========================================
-- Objetivo: Guardar instantáneas ejecutivas (reportes inmutables generados por sistema o IA).

create table if not exists public.brain_snapshots (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    
    snapshot_type text not null,
    title text not null,
    summary text null,
    
    payload jsonb not null default '{}'::jsonb,
    
    generated_by_user_id uuid null,
    generated_by_ai_run_id uuid null,
    
    date_scope_start timestamptz null,
    date_scope_end timestamptz null,
    
    created_at timestamptz not null default now(),

    constraint brain_snapshots_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_snapshots_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_snapshots_user_fk
        foreign key (generated_by_user_id) references public.eth_users(id) on delete set null,

    constraint brain_snapshots_ai_run_fk
        foreign key (generated_by_ai_run_id) references public.brain_ai_runs(id) on delete set null,

    constraint brain_snapshots_type_chk
        check (snapshot_type in ('DAILY_EXECUTIVE', 'WEEKLY_EXECUTIVE', 'LIQUIDITY', 'RISK', 'FORECAST'))
);

comment on table public.brain_snapshots is 'Snapshots inmutables de situación financiera generados desde el Chat, para el CFO o auditoría.';
comment on column public.brain_snapshots.payload is 'Estado exacto de las cuentas/indicadores en el momento del snapshot para que sea irrepetible y fijo.';



-- === FILE: 15_brain_external_deliveries.sql ===

-- ==========================================
-- BRAIN IA - 15_EXTERNAL_DELIVERIES
-- ==========================================
-- Objetivo: Registrar envíos externos de información generada en Brain IA a canales como WhatsApp, Telegram o Email.

create table if not exists public.brain_external_deliveries (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    
    snapshot_id uuid null,
    ai_run_id uuid null,
    source_thread_id uuid null,
    
    delivery_channel text not null,
    
    destination_label text not null,
    destination_ref text null,
    
    delivery_status text not null default 'PENDING',
    
    sent_by uuid null,
    sent_at timestamptz null,
    
    error_message text null,
    payload jsonb not null default '{}'::jsonb,
    
    created_at timestamptz not null default now(),

    constraint brain_external_deliveries_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_external_deliveries_snapshot_fk
        foreign key (snapshot_id) references public.brain_snapshots(id) on delete set null,

    constraint brain_external_deliveries_ai_run_fk
        foreign key (ai_run_id) references public.brain_ai_runs(id) on delete set null,

    constraint brain_external_deliveries_thread_fk
        foreign key (source_thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_external_deliveries_user_fk
        foreign key (sent_by) references public.eth_users(id) on delete set null,

    constraint brain_external_deliveries_channel_not_blank_chk
        check (btrim(delivery_channel) <> ''),

    constraint brain_external_deliveries_destination_label_not_blank_chk
        check (btrim(destination_label) <> ''),

    constraint brain_external_deliveries_status_not_blank_chk
        check (btrim(delivery_status) <> ''),

    constraint brain_external_deliveries_channel_chk
        check (delivery_channel in ('WHATSAPP', 'TELEGRAM', 'EMAIL', 'WEBHOOK')),
        
    constraint brain_external_deliveries_status_chk
        check (delivery_status in ('PENDING', 'SENT', 'DELIVERED', 'FAILED', 'CANCELLED')),

    constraint brain_external_deliveries_payload_object_chk
        check (jsonb_typeof(payload) = 'object'),

    constraint brain_external_deliveries_requires_source_chk
        check (
            snapshot_id is not null
            or
            ai_run_id is not null
            or
            source_thread_id is not null
        ),

    constraint brain_external_deliveries_sent_at_consistency_chk
        check (
            (delivery_status = 'PENDING' and sent_at is null)
            or
            (delivery_status in ('SENT', 'DELIVERED', 'FAILED', 'CANCELLED'))
        )
);

comment on table public.brain_external_deliveries is 'Trazabilidad de la salida de datos desde Brain IA (CFO Board) hacia el exterior a través de WhatsApp, Email o Webhook.';
comment on column public.brain_external_deliveries.destination_ref is 'Número de teléfono, email, o URL del webhook destino.';



-- === FILE: 16_brain_audit_triggers.sql ===

-- ==========================================
-- BRAIN IA - 16_AUDIT_TRIGGERS
-- ==========================================
-- Objetivo: Configurar triggers automáticos para `updated_at`, contabilidad de respuestas, y bloqueos por archivo.

-- 16.A Trigger Genérico de Updated At
CREATE OR REPLACE FUNCTION public.brain_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar a tablas críticas
CREATE TRIGGER set_brain_threads_updated_at
BEFORE UPDATE ON public.brain_threads
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_thread_members_updated_at
BEFORE UPDATE ON public.brain_thread_members
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_messages_updated_at
BEFORE UPDATE ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_presence_state_updated_at
BEFORE UPDATE ON public.brain_presence_state
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();


-- 16.B Trigger contador de respuestas (reply_count)
CREATE OR REPLACE FUNCTION public.brain_update_reply_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.parent_message_id IS NOT NULL THEN
        UPDATE public.brain_messages
        SET reply_count = reply_count + 1
        WHERE id = NEW.parent_message_id;
    ELSIF TG_OP = 'DELETE' AND OLD.parent_message_id IS NOT NULL THEN
        UPDATE public.brain_messages
        SET reply_count = GREATEST(0, reply_count - 1)
        WHERE id = OLD.parent_message_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_brain_reply_count
AFTER INSERT OR DELETE ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_update_reply_count();


-- 16.C Trigger last_message_at en threads
CREATE OR REPLACE FUNCTION public.brain_update_thread_last_message_at()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.brain_threads
        SET last_message_at = NEW.created_at
        WHERE id = NEW.thread_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_brain_thread_last_message
AFTER INSERT ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_update_thread_last_message_at();



-- === FILE: 17_brain_performance_indexes.sql ===

-- ==========================================
-- BRAIN IA - 17_PERFORMANCE_INDEXES
-- ==========================================
-- Objetivo: Garantizar la viabilidad enterprise acelerando las lecturas cruzadas críticas.

-- Filtro principal: TODO depende primordialmente del tenant.
CREATE INDEX IF NOT EXISTS idx_brain_threads_company ON public.brain_threads(company_id);

-- Para cargar la lista de chats rápida de un usuario o calcular insignias de "no leídos".
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_user ON public.brain_thread_members(user_id);
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_thread ON public.brain_thread_members(thread_id);

-- Para cargar el historial (timeline) de un chat y los hilos derivados.
CREATE INDEX IF NOT EXISTS idx_brain_messages_thread ON public.brain_messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_brain_messages_parent ON public.brain_messages(parent_message_id) WHERE parent_message_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brain_messages_created_at ON public.brain_messages(created_at DESC);

-- Conexiones polimórficas (Vital para que Lyntra recupere "los comentarios de este forecast" rápidamente)
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_target ON public.brain_linked_entities(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_thread ON public.brain_linked_entities(thread_id) WHERE thread_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_message ON public.brain_linked_entities(message_id) WHERE message_id IS NOT NULL;

-- Notificaciones y Menciones (Bandeja de entrada)
CREATE INDEX IF NOT EXISTS idx_brain_message_mentions_user ON public.brain_message_mentions(mentioned_user_id);
CREATE INDEX IF NOT EXISTS idx_brain_notification_events_user ON public.brain_notification_events(target_user_id);

-- Estado de Lectura
CREATE INDEX IF NOT EXISTS idx_brain_message_reads_message ON public.brain_message_reads(message_id);

-- Ordenación rápida de Threads por actividad (La bandeja principal del inbox)
CREATE INDEX IF NOT EXISTS idx_brain_threads_last_message ON public.brain_threads(last_message_at DESC NULLS LAST);



-- === FILE: 18_brain_rls_policies.sql ===

-- ==========================================
-- BRAIN IA - 18_RLS_POLICIES
-- ==========================================
-- Objetivo: Restringir por Tenant (company_id) y Membresía la visibilidad y acción.

-- 18.A Habilitar RLS en todas las tablas
ALTER TABLE public.brain_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_thread_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_mentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_linked_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_notification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_presence_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_pinned_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_pinned_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_channel_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_ai_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_external_deliveries ENABLE ROW LEVEL SECURITY;

-- 18.B Políticas Base (Ejemplo Genérico de Arquitectura)
-- NOTA: Las implementaciones exactas de Supabase auth.uid() dependen del framework interno.
-- Asumimos que exista una función custom get_current_user_company_id() o similar, 
-- o validación vía auth.uid() contra public.eth_users.

-- Política 1: Solo veo los Threads de mi Compañía, y (si es privado) sólo donde soy miembro.
CREATE POLICY "Users can view threads in their company if public or if they are members" 
ON public.brain_threads 
FOR SELECT 
USING (
    company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()) 
    AND (
        is_private = false 
        OR 
        EXISTS (SELECT 1 FROM public.brain_thread_members btm WHERE btm.thread_id = id AND btm.user_id = auth.uid() AND is_active = true)
    )
);

-- Política 2: Solo veo mensajes de Threads a los que tengo acceso de vista precalculado.
CREATE POLICY "Users can view messages of threads they have access to" 
ON public.brain_messages
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.brain_threads bt 
        WHERE bt.id = brain_messages.thread_id
        -- Esta anidación implícitamente aplica el RLS del thread
    )
);

-- Política 3: Inserción de Mensajes. Solo si soy miembro activo y tengo can_post = true.
CREATE POLICY "Users can insert messages if they are active members and can_post is true" 
ON public.brain_messages
FOR INSERT 
WITH CHECK (
    sender_user_id = auth.uid() 
    AND 
    EXISTS (
        SELECT 1 FROM public.brain_thread_members btm 
        WHERE btm.thread_id = thread_id AND btm.user_id = auth.uid() AND btm.is_active = true AND btm.can_post = true
    )
);

-- Política 4: Solo puedo editar o borrar MIS propios mensajes (borrado lógico).
CREATE POLICY "Users can update/soft_delete their own messages" 
ON public.brain_messages
FOR UPDATE 
USING (
    sender_user_id = auth.uid()
);

-- Política 5: Membresía (Ver quién más está en mis hilos).
CREATE POLICY "Users can view members of their accessed threads" 
ON public.brain_thread_members
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.brain_threads bt 
        WHERE bt.id = brain_thread_members.thread_id
    )
);

-- Política 6: Notificaciones de Eventos dirigidas a Mí.
CREATE POLICY "Users see only their own notification events" 
ON public.brain_notification_events
FOR SELECT 
USING (
    target_user_id = auth.uid()
);

-- ==========================================
-- FIN DEL ESQUEMA SQL
-- ==========================================


