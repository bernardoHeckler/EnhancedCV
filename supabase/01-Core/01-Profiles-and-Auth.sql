-- =====================================================
-- 01-CORE: PROFILES & AUTH TRIGGERS
-- Descrição: Gerencia a identidade do usuário e automações de conta.
-- =====================================================

-- Tabela mestre de usuários (Extensão do Auth.Users)
create table public.profiles (
  id              uuid references auth.users(id) on delete cascade primary key,
  full_name       text,
  email           text,
  avatar_url      text,
  city            text,
  state           text,
  country         text default 'Brasil',
  phone           text,
  job_type        text[] default '{}',
  linkedin_url    text,
  github_url      text,
  portfolio_url   text,
  blog_url        text,
  instagram_url   text,
  other_links     jsonb default '[]',
  onboarding_done boolean default false,
  profile_complete boolean default false,
  profile_suggestions jsonb,
  profile_suggestions_at timestamptz,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- TRIGGER: Criação automática de perfil via Auth Hook
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- TRIGGER: Atualização automática do timestamp 'updated_at'
create or replace function public.set_updated_at()
returns trigger language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();