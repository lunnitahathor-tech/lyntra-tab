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
