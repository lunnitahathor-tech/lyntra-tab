-- ==========================================
-- BRAIN IA - 20_ANALYTICS_EVENTS
-- ==========================================
-- Objetivo: Registrar los eventos de telemetría y salud de Brain IA.

create table if not exists public.brain_analytics_events (
    id uuid primary key default gen_random_uuid(),
    company_id uuid not null,
    
    user_id uuid null,
    event_name text not null,
    
    entity_type text null,
    entity_id text null,
    thread_id uuid null,
    
    metadata jsonb not null default '{}'::jsonb,
    
    occurred_at timestamptz not null default now(),

    constraint brain_analytics_company_fk
        foreign key (company_id) references public.eth_companies(id) on delete cascade,

    constraint brain_analytics_user_fk
        foreign key (user_id) references public.eth_users(id) on delete set null,
        
    constraint brain_analytics_thread_fk
        foreign key (thread_id) references public.brain_threads(id) on delete set null
);

create index if not exists idx_brain_analytics_company_event on public.brain_analytics_events(company_id, event_name);
create index if not exists idx_brain_analytics_time on public.brain_analytics_events(occurred_at desc);

-- RLS para Analytics
ALTER TABLE public.brain_analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own analytics events" 
ON public.brain_analytics_events
FOR INSERT 
WITH CHECK (
    user_id = auth.uid() OR user_id IS NULL
);

CREATE POLICY "Users can view analytics for their company" 
ON public.brain_analytics_events
FOR SELECT 
USING (
    company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid())
);

-- Basic view for health check
create or replace view public.brain_health_summary as
select 
    company_id,
    count(*) filter (where event_name = 'message_delivery_failed') as failed_messages,
    count(*) filter (where event_name = 'attachment_upload_failed') as failed_uploads,
    count(*) filter (where event_name = 'ai_run_failed') as failed_ai_runs,
    max(occurred_at) as last_calculated
from public.brain_analytics_events
group by company_id;

-- Basic view for usage stats
create or replace view public.brain_usage_summary as
select 
    company_id,
    count(distinct user_id) as active_users,
    count(*) filter (where event_name = 'message_sent') as messages_sent,
    count(*) filter (where event_name = 'attachment_upload_completed') as attachments_shared,
    count(*) filter (where event_name = 'ai_run_completed') as ai_runs_completed,
    count(distinct thread_id) as active_threads
from public.brain_analytics_events
where occurred_at > now() - interval '30 days'
group by company_id;

comment on table public.brain_analytics_events is 'Telemetría de adopción, interacciones y salud operativa del módulo Brain.';
