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
