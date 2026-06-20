-- 008_bank_core.sql
-- Estructura bancaria core en la BD del Tenant

create table if not exists eth_bank_accounts (
    id uuid primary key default gen_random_uuid(),
    company_id uuid not null,
    bank_name text not null,
    account_number text not null,
    iban text,
    currency text not null default 'EUR',
    current_balance numeric(18,2) default 0,
    is_active boolean default true,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create table if not exists eth_bank_statements (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references eth_bank_accounts(id) on delete cascade,
    statement_number text,
    from_date date not null,
    to_date date not null,
    opening_balance numeric(18,2),
    closing_balance numeric(18,2),
    source_file_id uuid,
    created_at timestamptz default now()
);

create table if not exists eth_bank_transactions (
    id uuid primary key default gen_random_uuid(),
    account_id uuid references eth_bank_accounts(id) on delete cascade,
    statement_id uuid references eth_bank_statements(id) on delete set null,
    value_date date not null,
    posted_date date,
    amount numeric(18,2) not null,
    currency text not null,
    description text,
    counterparty text,
    reference text,
    category_id uuid,
    status text default 'pending', -- 'pending', 'matched', 'ignored'
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz default now()
);

-- RLS
alter table eth_bank_accounts enable row level security;
alter table eth_bank_statements enable row level security;
alter table eth_bank_transactions enable row level security;

-- Simple policies (assuming company_id links to tenant context)
create policy "Tenant access to banking" on eth_bank_accounts for all using (true);
create policy "Tenant access to statements" on eth_bank_statements for all using (true);
create policy "Tenant access to transactions" on eth_bank_transactions for all using (true);
