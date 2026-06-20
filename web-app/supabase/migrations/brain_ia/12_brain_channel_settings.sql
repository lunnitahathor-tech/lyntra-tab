-- ==========================================
-- BRAIN IA - 12_CHANNEL_SETTINGS
-- ==========================================
-- Objetivo: Configurar el comportamiento fino y políticas de canales o entity rooms.

create table if not exists public.brain_channel_settings (
    thread_id uuid primary key,
    
    posting_policy text not null default 'ANYONE',
    upload_policy text not null default 'ANYONE',
    
    ai_enabled boolean not null default true,
    external_delivery_enabled boolean not null default false,
    
    retention_days integer null,
    
    allow_reactions boolean not null default true,
    allow_threads boolean not null default true,
    allow_member_invites boolean not null default false,
    
    metadata jsonb not null default '{}'::jsonb,
    
    updated_by uuid not null,
    updated_at timestamptz not null default now(),

    constraint brain_channel_settings_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete cascade,
        
    constraint brain_channel_settings_user_fk
        foreign key (updated_by) references public.eth_users(id) on delete restrict,

    constraint brain_channel_settings_posting_chk
        check (posting_policy in ('ANYONE', 'ADMIN_ONLY', 'READ_ONLY')),

    constraint brain_channel_settings_upload_chk
        check (upload_policy in ('ANYONE', 'ADMIN_ONLY', 'READ_ONLY')),
        
    constraint brain_channel_settings_retention_chk
        check (retention_days is null or retention_days > 0)
);

comment on table public.brain_channel_settings is 'Configuraciones avanzadas ligadas a hilos de tipo CHANNEL o ENTITY_ROOM. (No suelen aplicar a directos).';
comment on column public.brain_channel_settings.posting_policy is 'Quien puede escribir globalmente en el canal: ANYONE, ADMIN_ONLY, READ_ONLY.';
comment on column public.brain_channel_settings.ai_enabled is 'Si la IA de Brain tiene permiso para escuchar y auto-responder en este canal.';
comment on column public.brain_channel_settings.retention_days is 'Días de retención para limpieza automática. Null = ilimitado.';
