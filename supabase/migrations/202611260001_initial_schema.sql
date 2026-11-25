create extension if not exists pgcrypto;
create table if not exists public.sources (
  id text primary key, name text not null, source_type text not null, base_url text not null,
  enabled boolean not null default true, configuration jsonb not null default '{}'::jsonb,
  last_fetched_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(), source_id text not null references public.sources(id), external_id text,
  title text not null, canonical_url text not null unique, author text, published_at timestamptz,
  fetched_at timestamptz not null default now(), summary text, content_excerpt text,
  categories text[] not null default '{}', relevance_score double precision, importance_score double precision,
  content_hash text, created_at timestamptz not null default now(), unique(source_id, external_id)
);
create table if not exists public.agent_runs (
  id uuid primary key, user_id text, workspace_id text, request text not null,
  status text not null check (status in ('running','completed','failed')), started_at timestamptz not null default now(),
  completed_at timestamptz, articles_retrieved integer not null default 0, articles_selected integer not null default 0, error text
);
create index if not exists articles_published_at_idx on public.articles(published_at desc);
create index if not exists articles_source_idx on public.articles(source_id);
alter table public.sources enable row level security;
alter table public.articles enable row level security;
alter table public.agent_runs enable row level security;
-- Server access uses the service role key; no anonymous client policies are granted.
insert into public.sources (id, name, source_type, base_url, enabled) values
  ('anthropic', 'Anthropic', 'html', 'https://www.anthropic.com/news', true),
  ('openai', 'OpenAI', 'html', 'https://openai.com/news/', true),
  ('cursor', 'Cursor', 'html', 'https://cursor.com/blog', true),
  ('hackernews', 'Hacker News', 'api', 'https://hacker-news.firebaseio.com/v0', true)
on conflict (id) do update set name = excluded.name, source_type = excluded.source_type, base_url = excluded.base_url;
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.sources, public.articles, public.agent_runs to service_role;
