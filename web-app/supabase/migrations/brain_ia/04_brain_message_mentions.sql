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
