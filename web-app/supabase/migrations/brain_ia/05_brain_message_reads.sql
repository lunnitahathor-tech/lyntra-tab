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
