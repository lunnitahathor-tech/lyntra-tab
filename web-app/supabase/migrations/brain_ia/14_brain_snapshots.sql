-- ==========================================
-- BRAIN IA - 14_SNAPSHOTS
-- ==========================================
-- Objetivo: Guardar instantáneas ejecutivas (reportes inmutables generados por sistema o IA).

create table if not exists public.brain_snapshots (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    
    snapshot_type text not null,
    title text not null,
    summary text null,
    
    payload jsonb not null default '{}'::jsonb,
    
    generated_by_user_id uuid null,
    generated_by_ai_run_id uuid null,
    
    date_scope_start timestamptz null,
    date_scope_end timestamptz null,
    
    created_at timestamptz not null default now(),

    constraint brain_snapshots_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_snapshots_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_snapshots_user_fk
        foreign key (generated_by_user_id) references public.eth_users(id) on delete set null,

    constraint brain_snapshots_ai_run_fk
        foreign key (generated_by_ai_run_id) references public.brain_ai_runs(id) on delete set null,

    constraint brain_snapshots_type_chk
        check (snapshot_type in ('DAILY_EXECUTIVE', 'WEEKLY_EXECUTIVE', 'LIQUIDITY', 'RISK', 'FORECAST'))
);

comment on table public.brain_snapshots is 'Snapshots inmutables de situación financiera generados desde el Chat, para el CFO o auditoría.';
comment on column public.brain_snapshots.payload is 'Estado exacto de las cuentas/indicadores en el momento del snapshot para que sea irrepetible y fijo.';
