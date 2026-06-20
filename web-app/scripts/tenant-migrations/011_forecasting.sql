-- 011_forecasting.sql
-- Estructura de previsiones (forecasting) en la BD del Tenant

create table if not exists cashflow_forecasts (
    id uuid primary key default gen_random_uuid(),
    company_id uuid not null,
    forecast_name text not null,
    scenario text default 'base', -- 'base', 'optimistic', 'pessimistic'
    period_start date not null,
    period_end date not null,
    status text default 'draft',
    metadata jsonb default '{}'::jsonb,
    created_by uuid,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table if not exists forecast_lines (
    id uuid primary key default gen_random_uuid(),
    forecast_id uuid references cashflow_forecasts(id) on delete cascade,
    line_type text not null, -- 'inflow', 'outflow'
    category text,
    period_date date not null,
    expected_amount numeric(14,2) not null default 0,
    confidence numeric(5,2) default 100,
    source_type text, -- 'manual', 'ai', 'invoice', 'budget'
    source_id uuid,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Indices
create index if not exists idx_cf_forecast_company on cashflow_forecasts(company_id);
create index if not exists idx_forecast_lines_date on forecast_lines(period_date);

-- RLS
alter table cashflow_forecasts enable row level security;
alter table forecast_lines enable row level security;

create policy "Tenant access to forecasts" on cashflow_forecasts for all using (true);
create policy "Tenant access to forecast lines" on forecast_lines for all using (true);
