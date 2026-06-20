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
