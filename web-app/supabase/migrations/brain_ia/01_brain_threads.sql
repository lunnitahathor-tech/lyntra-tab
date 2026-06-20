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
