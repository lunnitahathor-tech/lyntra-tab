-- 006_eth_ai_extractions.sql
-- Almacena los resultados de extracciones de documentos (OCR/IDP) en la BD del Tenant

create table if not exists eth_ai_extractions (
    id uuid primary key default gen_random_uuid(),
    document_id uuid,
    source_filename text,
    source_mime_type text,
    extraction_type text not null,
    extracted_data jsonb not null default '{}'::jsonb,
    confidence numeric(5,2),
    status text not null default 'pending',
    ai_log_id uuid references eth_ai_logs(id) on delete set null,
    created_by uuid,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- Indices
create index if not exists idx_ai_extractions_document on eth_ai_extractions(document_id);
create index if not exists idx_ai_extractions_status on eth_ai_extractions(status);

-- RLS
alter table eth_ai_extractions enable row level security;

create policy "Users can view their own AI extractions"
    on eth_ai_extractions for select
    using (auth.uid() = created_by);

create policy "Users can insert their own AI extractions"
    on eth_ai_extractions for insert
    with check (auth.uid() = created_by);

-- Trigger para updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_eth_ai_extractions_updated_at
    before update on eth_ai_extractions
    for each row
    execute function update_updated_at_column();
