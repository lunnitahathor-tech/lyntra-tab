-- 009_matching_engine.sql
-- Resultados de conciliación en la BD del Tenant

create table if not exists eth_matching_runs (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references eth_bank_accounts(id),
    status text not null, -- 'running', 'completed', 'failed'
    total_transactions integer default 0,
    matched_count integer default 0,
    config jsonb default '{}'::jsonb,
    started_at timestamptz default now(),
    completed_at timestamptz
);

create table if not exists eth_matching_results (
    id uuid primary key default gen_random_uuid(),
    run_id uuid references eth_matching_runs(id) on delete cascade,
    transaction_id uuid references eth_bank_transactions(id) on delete cascade,
    candidate_id uuid not null, -- ID of the invoice/record matched
    candidate_type text not null, -- 'invoice', 'payment', etc.
    confidence numeric(5,2) not null,
    reason text,
    rule_applied text,
    score_breakdown jsonb,
    is_confirmed boolean default false,
    confirmed_at timestamptz,
    confirmed_by uuid,
    created_at timestamptz default now()
);

-- RLS
alter table eth_matching_runs enable row level security;
alter table eth_matching_results enable row level security;

create policy "Tenant access to matching runs" on eth_matching_runs for all using (true);
create policy "Tenant access to matching results" on eth_matching_results for all using (true);
