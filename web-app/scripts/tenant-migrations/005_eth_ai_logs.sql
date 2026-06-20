-- 005_eth_ai_logs.sql
-- Almacena el historial de ejecuciones de IA en la BD del Tenant

create table if not exists eth_ai_logs (
    id uuid primary key default gen_random_uuid(),
    run_id uuid default gen_random_uuid(),
    module text not null,
    action text not null,
    model text,
    prompt_hash text,
    prompt_preview text,
    response_preview text,
    tokens_input integer default 0,
    tokens_output integer default 0,
    estimated_cost numeric(12,6) default 0,
    status text not null default 'success',
    error_message text,
    metadata jsonb not null default '{}'::jsonb,
    created_by uuid,
    created_at timestamptz default now()
);

-- Indices para búsqueda rápida
create index if not exists idx_ai_logs_run_id on eth_ai_logs(run_id);
create index if not exists idx_ai_logs_module on eth_ai_logs(module);
create index if not exists idx_ai_logs_created_at on eth_ai_logs(created_at);

-- RLS (Row Level Security)
alter table eth_ai_logs enable row level security;

create policy "Users can view their own AI logs"
    on eth_ai_logs for select
    using (auth.uid() = created_by);

create policy "Users can insert their own AI logs"
    on eth_ai_logs for insert
    with check (auth.uid() = created_by);
