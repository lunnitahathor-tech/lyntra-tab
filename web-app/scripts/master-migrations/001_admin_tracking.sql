-- 001_admin_tracking.sql
-- Tablas de administración de Tenants en la BD Maestra

-- 1. Estado de Migraciones por Tenant
create table if not exists lyntra_tenant_migration_state (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references lyntra_tenants(id) on delete cascade,
    migration_key text not null,
    migration_name text not null,
    checksum text,
    status text not null default 'pending', -- pending, running, applied, failed, skipped
    started_at timestamptz,
    finished_at timestamptz,
    error_message text,
    applied_by uuid,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    unique(tenant_id, migration_key)
);

-- 2. Historial de Healthchecks
create table if not exists lyntra_tenant_health_checks (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid not null references lyntra_tenants(id) on delete cascade,
    status text not null, -- healthy, degraded, offline, unknown
    modules jsonb not null default '{}'::jsonb,
    missing_tables jsonb not null default '[]'::jsonb,
    warnings jsonb not null default '[]'::jsonb,
    error_message text,
    checked_at timestamptz default now(),
    checked_by uuid
);

-- 3. Auditoría Administrativa BYOD
create table if not exists lyntra_tenant_admin_audit (
    id uuid primary key default gen_random_uuid(),
    tenant_id uuid references lyntra_tenants(id) on delete set null,
    actor_user_id uuid,
    action text not null, -- tenant_created, credentials_rotated, migration_applied, etc.
    target text,
    status text not null default 'success',
    metadata jsonb not null default '{}'::jsonb,
    error_message text,
    created_at timestamptz default now()
);

-- Índices de rendimiento
create index if not exists idx_migration_state_tenant on lyntra_tenant_migration_state(tenant_id);
create index if not exists idx_health_checks_tenant on lyntra_tenant_health_checks(tenant_id);
create index if not exists idx_admin_audit_tenant on lyntra_tenant_admin_audit(tenant_id);
create index if not exists idx_admin_audit_action on lyntra_tenant_admin_audit(action);
