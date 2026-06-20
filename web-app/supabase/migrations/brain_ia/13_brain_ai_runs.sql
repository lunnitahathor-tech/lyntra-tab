-- ==========================================
-- BRAIN IA - 13_AI_RUNS
-- ==========================================
-- Objetivo: Registrar las ejecuciones de IA para auditar prompts, tokens (futuro) y contextos.

create table if not exists public.brain_ai_runs (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    message_id uuid null,
    
    user_id uuid not null,
    
    command_key text not null,
    prompt_version_id text null,
    model_used text null,
    
    input_payload jsonb not null default '{}'::jsonb,
    output_result jsonb null,
    result_type text null,
    
    status text not null default 'QUEUED',
    error_message text null,
    
    cost_estimated numeric null,
    took_ms integer null,
    policy_id uuid null,
    
    created_at timestamptz not null default now(),
    completed_at timestamptz null,

    constraint brain_ai_runs_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_ai_runs_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_ai_runs_message_fk
        foreign key (message_id) references public.brain_messages(id) on delete set null,

    constraint brain_ai_runs_user_fk
        foreign key (user_id) references public.eth_users(id) on delete set null,
        
    constraint brain_ai_runs_status_chk
        check (status in ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'BLOCKED'))
);

comment on table public.brain_ai_runs is 'Auditoría de ejecuciones de IA de Brain, rastreando comandos, inferencias, estado y metadata.';
comment on column public.brain_ai_runs.command_key is 'Comando IA que disparó el run (e.g. summary, classify).';
comment on column public.brain_ai_runs.status is 'Estado del job de IA.';
