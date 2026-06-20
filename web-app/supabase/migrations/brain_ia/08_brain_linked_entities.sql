-- ==========================================
-- BRAIN IA - 08_LINKED_ENTITIES
-- ==========================================
-- Objetivo: Vincular threads o mensajes de Brain IA de forma polimórfica con entidades reales del ERP (Lyntra).

create table if not exists public.brain_linked_entities (
    id uuid primary key default gen_random_uuid(),

    company_id uuid not null,
    
    thread_id uuid null,
    message_id uuid null,
    
    entity_type text not null,
    entity_id uuid not null,
    
    relation_type text not null default 'REFERENCE',
    
    created_by uuid null,
    
    metadata jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now(),

    constraint brain_linked_entities_company_fk
        foreign key (company_id)
        references public.eth_companies(id)
        on delete cascade,

    constraint brain_linked_entities_thread_fk
        foreign key (thread_id)
        references public.brain_threads(id)
        on delete cascade,

    constraint brain_linked_entities_message_fk
        foreign key (message_id)
        references public.brain_messages(id)
        on delete cascade,

    constraint brain_linked_entities_user_fk
        foreign key (created_by)
        references public.eth_users(id)
        on delete set null,

    -- Asegurar que al menos mapea el vínculo a un hilo o a un mensaje
    constraint brain_linked_entities_target_chk
        check (thread_id is not null or message_id is not null),

    -- Checks básicos extensibles de tipologías
    constraint brain_linked_entities_entity_type_chk
        check (
            entity_type in (
                'company', 'bank_account', 'bank_movement', 'forecast', 
                'forecast_snapshot', 'alert', 'reconciliation_case', 
                'payment', 'collection', 'task', 'document', 'dossier', 
                'incident', 'workflow', 'user'
            )
        ),
        
    constraint brain_linked_entities_relation_type_chk
        check (
            relation_type in (
                'REFERENCE', 'SOURCE', 'CONTEXT', 
                'PRIMARY', 'COMMENTARY', 'SYSTEM'
            )
        )
);

comment on table public.brain_linked_entities is
'Vinculación polimórfica entre el chat y el negocio (ERP Lyntra). Convierte a Brain IA en el centro operativo.';

comment on column public.brain_linked_entities.entity_type is
'Tipo de entidad referenciada (account, alert, payment, etc.). Se usa texto con check para evitar enum cerrado prematuro.';

comment on column public.brain_linked_entities.relation_type is
'Naturaleza del vínculo: REFERENCE, SOURCE, PRIMARY, COMMENTARY, SYSTEM, etc.';

comment on column public.brain_linked_entities.metadata is
'Metadatos útiles para la UI: label visual, path de navegación, flags auto-generados o mini resumen.';
