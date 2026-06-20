-- 007_eth_ai_feedback.sql
-- Almacena el feedback de usuarios sobre extracciones de IA en la BD del Tenant

create table if not exists eth_ai_feedback (
    id uuid primary key default gen_random_uuid(),
    ai_log_id uuid references eth_ai_logs(id) on delete cascade,
    extraction_id uuid references eth_ai_extractions(id) on delete cascade,
    feedback_type text not null, -- 'CORRECTION', 'APPROVAL', 'REJECTION'
    original_value jsonb,
    corrected_value jsonb,
    comment text,
    created_by uuid,
    created_at timestamptz default now()
);

-- Indices
create index if not exists idx_ai_feedback_log on eth_ai_feedback(ai_log_id);
create index if not exists idx_ai_feedback_extraction on eth_ai_feedback(extraction_id);

-- RLS
alter table eth_ai_feedback enable row level security;

create policy "Users can manage their own AI feedback"
    on eth_ai_feedback for all
    using (auth.uid() = created_by);
