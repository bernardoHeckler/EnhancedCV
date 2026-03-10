-- =====================================================
-- 04-SECURITY: STORAGE, RLS & PERMISSIONS
-- Descrição: Proteção de dados por usuário e gestão de arquivos.
-- =====================================================

-- 1. ATIVAÇÃO DE RLS (SEGURANÇA POR LINHA)
-- Isso impede que qualquer query acesse dados sem uma política definida.
alter table public.profiles       enable row level security;
alter table public.cvs            enable row level security;
alter table public.job_postings   enable row level security;
alter table public.generated_cvs  enable row level security;
alter table public.skills         enable row level security;
alter table public.experiences    enable row level security;
alter table public.projects       enable row level security;
alter table public.education      enable row level security;
alter table public.certifications enable row level security;
alter table public.languages      enable row level security;
alter table public.compatibility_analyses enable row level security;
alter table public.applications   enable row level security;

-- 2. POLÍTICAS DE ACESSO AOS DADOS (TABELAS)
-- O padrão aqui é: auth.uid() deve ser igual ao ID do proprietário do dado.

-- Perfil: O usuário gerencia apenas seu próprio UID
create policy "profiles: own access" on public.profiles 
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Conteúdo e Currículos: Onde o user_id é a chave de ligação
create policy "cvs: own"           on public.cvs            for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "jobs: own"          on public.job_postings   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "gen_cvs: own"       on public.generated_cvs  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "skills: own"        on public.skills         for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "exp: own"           on public.experiences    for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "proj: own"          on public.projects       for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "edu: own"           on public.education      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cert: own"          on public.certifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "lang: own"          on public.languages      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "analysis: own"      on public.compatibility_analyses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "applications: own"  on public.applications   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3. GESTÃO DE STORAGE (BUCKETS)
-- Criação dos containers de arquivos caso não existam
insert into storage.buckets (id, name, public) 
values ('cvs', 'cvs', false), ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- POLÍTICAS PARA O BUCKET DE CVS (Privado)
-- Regra: A pasta do arquivo deve ter o mesmo nome do UID do usuário
create policy "cvs storage: own access"
  on storage.objects for all
  using (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'cvs' and auth.uid()::text = (storage.foldername(name))[1]);

-- POLÍTICAS PARA O BUCKET DE AVATARES (Upload privado / Leitura pública)
create policy "avatars storage: upload own"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars storage: update own"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "avatars storage: public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- 4. ÍNDICES DE PERFORMANCE ADICIONAIS
-- Melhora a velocidade de carregamento do Dashboard
create index if not exists idx_profiles_email on public.profiles(email);
create index if not exists idx_cvs_user_id on public.cvs(user_id);