-- ==========================================
-- BRAIN IA - 09_NOTIFICATIONS_BRIDGE
-- ==========================================
-- Objetivo: Registro puente de eventos notificables generados por Brain IA, para trazabilidad y sincronización con el sistema global.

create table if not exists public.brain_notification_events (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    thread_id uuid null,
    message_id uuid null,
    target_user_id uuid not null,

    notification_type text not null,
    
    title text not null,
    body text null,
    payload jsonb not null default '{}'::jsonb,

    is_read boolean not null default false,
    created_at timestamptz not null default now(),
    read_at timestamptz null,

    delivered_to_eth_notifications boolean not null default false,
    delivered_at timestamptz null,

    constraint brain_notification_events_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_notification_events_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_notification_events_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_notification_events_user_fk
        foreign key (target_user_id)
        references public.eth_users(id)
        on delete cascade,

    -- Checks funcionales
    constraint brain_notification_events_type_chk
        check (
            notification_type in (
                'MENTION', 'REPLY', 'THREAD_INVITE', 'THREAD_LOCKED',
                'SNAPSHOT_READY', 'AI_ALERT', 'EXTERNAL_DELIVERY', 'ENTITY_ACTIVITY'
            )
        )
);

comment on table public.brain_notification_events is
'Tabla puente para eventos notificables originados en Brain IA. Sirve de fuente para synchronización con el sistema global eth_notifications.';

comment on column public.brain_notification_events.delivered_to_eth_notifications is
'Marca técnica que indica si el evento ya fue propagado (ej. vía trigger o job) a la bandeja global del ERP.';
