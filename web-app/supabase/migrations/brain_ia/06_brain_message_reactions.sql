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
