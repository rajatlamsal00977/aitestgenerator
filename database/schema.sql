-- Enable pgvector for Phase 5 RAG (safe to run early)
create extension if not exists vector;

-- Saved generation batches (Phase 2+)
create table if not exists public.generation_batches (
  id uuid primary key default gen_random_uuid(),
  input_text text not null,
  test_cases jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_generation_batches_created_at
  on public.generation_batches (created_at desc);

-- Optional: embedding chunks for RAG (Phase 5)
create table if not exists public.test_case_chunks (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid references public.generation_batches (id) on delete cascade,
  test_case_id text,
  content text not null,
  embedding vector(768),
  created_at timestamptz not null default now()
);

create index if not exists idx_test_case_chunks_batch_id
  on public.test_case_chunks (batch_id);

-- IVFFLAT index optional after enough rows; omit for small dev datasets

create or replace function public.match_test_chunks(
  query_embedding vector(768),
  match_count int default 5
)
returns table (
  id uuid,
  content text,
  batch_id uuid,
  similarity float
)
language sql
stable
as $$
  select
    c.id,
    c.content,
    c.batch_id,
    1 - (c.embedding <=> query_embedding) as similarity
  from public.test_case_chunks c
  where c.embedding is not null
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
