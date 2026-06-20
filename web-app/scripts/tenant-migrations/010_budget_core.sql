-- 010_budget_core.sql
-- Estructura de presupuestos en la BD del Tenant

create table if not exists eth_budget_plans (
    id uuid primary key default gen_random_uuid(),
    company_id uuid not null,
    name text not null,
    description text,
    fiscal_year integer not null,
    currency text default 'EUR',
    status text default 'draft', -- 'draft', 'active', 'closed'
    metadata jsonb default '{}'::jsonb,
    created_by uuid,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table if not exists eth_budget_versions (
    id uuid primary key default gen_random_uuid(),
    budget_plan_id uuid references eth_budget_plans(id) on delete cascade,
    version_name text not null,
    version_number integer default 1,
    status text default 'draft', -- 'draft', 'approved', 'archived'
    approved_by uuid,
    approved_at timestamptz,
    metadata jsonb default '{}'::jsonb,
    created_by uuid,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table if not exists eth_budget_allocations (
    id uuid primary key default gen_random_uuid(),
    budget_version_id uuid references eth_budget_versions(id) on delete cascade,
    company_id uuid not null,
    cost_center_id uuid,
    category text,
    period_month date not null,
    planned_amount numeric(14,2) not null default 0,
    actual_amount numeric(14,2) default 0,
    variance_amount numeric(14,2) default 0,
    currency text default 'EUR',
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Indices
create index if not exists idx_budget_plans_company on eth_budget_plans(company_id);
create index if not exists idx_budget_allocations_period on eth_budget_allocations(period_month);

-- RLS
alter table eth_budget_plans enable row level security;
alter table eth_budget_versions enable row level security;
alter table eth_budget_allocations enable row level security;

create policy "Tenant access to budget plans" on eth_budget_plans for all using (true);
create policy "Tenant access to budget versions" on eth_budget_versions for all using (true);
create policy "Tenant access to budget allocations" on eth_budget_allocations for all using (true);
