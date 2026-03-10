-- =====================================================
-- 03-ANALYSIS: AI ENGINE & APPLICATIONS
-- Descrição: Vagas, análises de IA e controle de candidaturas.
-- =====================================================

-- Vagas de interesse (Scraping ou Manual)
create table public.job_postings (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  title       text, company text, platform text, description text not null, created_at  timestamptz default now()
);

-- CVs gerados especificamente para vagas
create table public.generated_cvs (
  id         uuid default gen_random_uuid() primary key,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  cv_id      uuid references public.cvs(id) on delete set null,
  job_id     uuid references public.job_postings(id) on delete set null,
  content_md text not null,
  ai_model   text default 'gemini-1.5-flash',
  version    int default 1,
  created_at timestamptz default now()
);

-- Análises de Compatibilidade (Score)
create table public.compatibility_analyses (
  id              uuid default gen_random_uuid() primary key,
  user_id         uuid references public.profiles(id) on delete cascade not null,
  job_title       text, company text, job_description text,
  score           int, nivel text, result_json jsonb, job_hash text,
  created_at      timestamptz default now()
);

-- Kanban de Candidaturas
create table public.applications (
  id          uuid default gen_random_uuid() primary key,
  user_id     uuid references public.profiles(id) on delete cascade not null,
  job_title   text not null,
  company     text,
  status      text not null default 'applied' check (status in ('applied','interview','offer','rejected')),
  cv_id       uuid references public.generated_cvs(id) on delete set null,
  applied_at  date default current_date,
  position    int  default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- Índices de Performance
create index idx_analyses_user_id on public.compatibility_analyses(user_id);
create index idx_analyses_job_hash on public.compatibility_analyses(user_id, job_hash);
create index idx_applications_user_status on public.applications(user_id, status);