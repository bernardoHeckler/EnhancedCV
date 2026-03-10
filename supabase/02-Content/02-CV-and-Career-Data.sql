-- =====================================================
-- 02-CONTENT: CV DATA & EXPERIENCES
-- Descrição: Tabelas de suporte para currículos e histórico.
-- =====================================================

-- Armazenamento de CVs originais (Parsing)
create table public.cvs (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  file_name    text not null,
  storage_path text not null,
  raw_text     text,
  created_at   timestamptz default now()
);

-- Histórico Profissional
create table public.experiences (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  job_title    text not null,
  company      text not null,
  location     text,
  start_date   date not null,
  end_date     date,
  is_current   boolean default false,
  description  text,
  achievements text[],
  technologies text[],
  created_at   timestamptz default now()
);

-- Formação Acadêmica
create table public.education (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  institution  text not null,
  degree       text,
  field        text not null,
  start_date   date,
  end_date     date,
  is_ongoing   boolean default false,
  description  text,
  created_at   timestamptz default now()
);

-- Projetos e Portfólio
create table public.projects (
  id           uuid default gen_random_uuid() primary key,
  user_id      uuid references public.profiles(id) on delete cascade not null,
  name         text not null,
  description  text,
  url          text,
  repo_url     text,
  technologies text[],
  start_date   date,
  end_date     date,
  is_ongoing   boolean default false,
  created_at   timestamptz default now()
);

-- Habilidades, Certificações e Idiomas
create table public.skills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  category text not null, name text not null, level text, created_at timestamptz default now()
);

create table public.certifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null, issuer text, description text, issued_year int, expiry_year int, url text, created_at timestamptz default now()
);

create table public.languages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null, level text not null, created_at timestamptz default now()
);