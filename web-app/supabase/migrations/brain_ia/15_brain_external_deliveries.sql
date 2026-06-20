-- ==========================================
-- BRAIN IA - 15_EXTERNAL_DELIVERIES
-- ==========================================
-- Objetivo: Registrar envíos externos de información generada en Brain IA a canales como WhatsApp, Telegram o Email.

create table if not exists public.brain_external_deliveries (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    
    snapshot_id uuid null,
    ai_run_id uuid null,
    source_thread_id uuid null,
    
    delivery_channel text not null,
    
    destination_label text not null,
    destination_ref text null,
    
    delivery_status text not null default 'PENDING',
    
    sent_by uuid null,
    sent_at timestamptz null,
    
    error_message text null,
    payload jsonb not null default '{}'::jsonb,
    
    created_at timestamptz not null default now(),

    constraint brain_external_deliveries_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_external_deliveries_snapshot_fk
        foreign key (snapshot_id) references public.brain_snapshots(id) on delete set null,

    constraint brain_external_deliveries_ai_run_fk
        foreign key (ai_run_id) references public.brain_ai_runs(id) on delete set null,

    constraint brain_external_deliveries_thread_fk
        foreign key (source_thread_id) references public.brain_threads(id) on delete set null,

    constraint brain_external_deliveries_user_fk
        foreign key (sent_by) references public.eth_users(id) on delete set null,

    constraint brain_external_deliveries_channel_not_blank_chk
        check (btrim(delivery_channel) <> ''),

    constraint brain_external_deliveries_destination_label_not_blank_chk
        check (btrim(destination_label) <> ''),

    constraint brain_external_deliveries_status_not_blank_chk
        check (btrim(delivery_status) <> ''),

    constraint brain_external_deliveries_channel_chk
        check (delivery_channel in ('WHATSAPP', 'TELEGRAM', 'EMAIL', 'WEBHOOK')),
        
    constraint brain_external_deliveries_status_chk
        check (delivery_status in ('PENDING', 'SENT', 'DELIVERED', 'FAILED', 'CANCELLED')),

    constraint brain_external_deliveries_payload_object_chk
        check (jsonb_typeof(payload) = 'object'),

    constraint brain_external_deliveries_requires_source_chk
        check (
            snapshot_id is not null
            or
            ai_run_id is not null
            or
            source_thread_id is not null
        ),

    constraint brain_external_deliveries_sent_at_consistency_chk
        check (
            (delivery_status = 'PENDING' and sent_at is null)
            or
            (delivery_status in ('SENT', 'DELIVERED', 'FAILED', 'CANCELLED'))
        )
);

comment on table public.brain_external_deliveries is 'Trazabilidad de la salida de datos desde Brain IA (CFO Board) hacia el exterior a través de WhatsApp, Email o Webhook.';
comment on column public.brain_external_deliveries.destination_ref is 'Número de teléfono, email, o URL del webhook destino.';
