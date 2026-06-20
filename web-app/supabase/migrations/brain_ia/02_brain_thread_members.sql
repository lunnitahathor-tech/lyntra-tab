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
