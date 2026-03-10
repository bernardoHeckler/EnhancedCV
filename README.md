# EnhancedCV 🚀

> **Sistema operacional:** Ubuntu Linux  
> **Stack:** Next.js 14 + FastAPI + Supabase + Google Gemini

---

## Pré-requisitos

Antes de começar, verifique se você tem tudo instalado. Abra o terminal e rode:

```bash
node -v      # precisa ser v18 ou superior
python3 --version   # precisa ser 3.11 ou superior
git --version
```

Se algum estiver faltando:

```bash
# Node.js via nvm (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20

# Python 3.11+
sudo apt update
sudo apt install python3 python3-pip python3-venv -y

# Git (provavelmente já tem)
sudo apt install git -y
```

---

## 1. Clonar o repositório

```bash
git clone https://github.com/bernardoHeckler/Enhanced_CV.git
cd Enhanced_CV
```

---

## 2. Banco de dados — Supabase

1. Acesse [supabase.com](https://supabase.com) e abra seu projeto
2. No menu lateral, vá em **SQL Editor → New query**
3. Copie todo o conteúdo do arquivo `supabase/schema.sql`
4. Cole no editor e clique em **Run** (ou `Ctrl+Enter`)
5. Confirme as tabelas criadas em **Table Editor**

**Configurar OAuth do GitHub:**
1. Acesse [github.com/settings/developers](https://github.com/settings/developers)
2. Clique em **New OAuth App** e preencha:
   - **Application name:** `EnhancedCV`
   - **Homepage URL:** `http://localhost:3000`
   - **Authorization callback URL:** `https://SEU_PROJETO.supabase.co/auth/v1/callback`
3. Copie o **Client ID** e gere um **Client Secret**
4. No Supabase: **Authentication → Providers → GitHub** → cole as duas chaves e salve

---

## 3. Backend — FastAPI

```bash
cd backend

# Criar e ativar ambiente virtual
python3 -m venv .venv
source .venv/bin/activate

# Instalar dependências
pip install -r requirements.txt

# Configurar variáveis de ambiente
cp .env.example .env
nano .env
```

Preencha o `.env` com suas chaves reais:

```env
GEMINI_API_KEY=sua_chave_do_google_ai_studio
GROQ_API_KEY=sua_chave_do_groq
SUPABASE_URL=https://xyzxyz.supabase.co
SUPABASE_SERVICE_KEY=sua_service_role_key
FRONTEND_URL=http://localhost:3000
```

Salve (`Ctrl+O` → `Enter` → `Ctrl+X`) e inicie o servidor:

```bash
uvicorn app.main:app --reload --port 8000
```

Resultado esperado:
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

Acesse **http://localhost:8000/docs** para ver a documentação automática da API.

> Caso de Uso: Deixe o terminal aberto e abra um novo para o frontend.

---

## 4. Frontend — Next.js

Abra um **novo terminal**:

```bash
cd Enhanced_CV/frontend

# Configurar variáveis de ambiente
cp .env.local.example .env.local
nano .env.local
```

Preencha com as chaves públicas do Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzxyz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_public_key
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Instale e inicie:

```bash
npm install
npm run dev
```

Resultado esperado:
```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

Acesse **http://localhost:3000** no navegador.

---

## 5. Verificar se tudo está funcionando

Com os dois servidores rodando, o fluxo esperado é:

| Etapa | URL | O que acontece |
|---|---|---|
| 1 | `localhost:3000` | Tela de login com botão do GitHub |
| 2 | *(após login)* | OAuth redireciona de volta para o app |
| 3 | `localhost:3000/onboarding` | Formulário de 4 etapas com seus dados |
| 4 | `localhost:3000/dashboard` | Confirmação de que tudo funcionou |

---

## Comandos do dia a dia

Sempre que for trabalhar no projeto, abra **dois terminais:**

**Terminal 1 — Backend:**
```bash
cd Enhanced_CV/backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd Enhanced_CV/frontend
npm run dev
```

Para desativar o ambiente virtual ao terminar:
```bash
deactivate
```

---

## Estrutura do projeto

```
Enhanced_CV/
├── frontend/                  # Next.js 14 + TypeScript + Tailwind
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx           # Rota raiz — redireciona conforme auth
│   │   │   ├── auth/
│   │   │   │   ├── page.tsx       # Tela de login com OAuth GitHub
│   │   │   │   └── callback/      # Handler do OAuth — valida e cria sessão
│   │   │   ├── onboarding/
│   │   │   │   └── page.tsx       # Formulário wizard 4 etapas (dados pessoais, experiências, etc)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx       # Dashboard principal com estatísticas
│   │   │   ├── generate/
│   │   │   │   └── page.tsx       # Upload de CV e geração otimizada via IA
│   │   │   ├── pro-profile/
│   │   │   │   └── page.tsx       # Gerenciamento do perfil profissional
│   │   │   ├── profile/
│   │   │   │   └── page.tsx       # Dados pessoais do usuário
│   │   │   ├── analysis/
│   │   │   │   └── page.tsx       # Análise de compatibilidade com vagas
│   │   │   ├── applications/
│   │   │   │   └── page.tsx       # Kanban de candidaturas
│   │   │   ├── history/
│   │   │   │   └── page.tsx       # Histórico de análises e CVs gerados
│   │   │   ├── kanban/
│   │   │   │   └── page.tsx       # Quadro kanban visual das aplicações
│   │   │   └── globals.css        # Estilos globais Tailwind
│   │   ├── components/
│   │   │   └── CVPreview.tsx      # Componente para preview de CVs
│   │   └── lib/
│   │       ├── api.ts            # Cliente HTTP para endpoints FastAPI
│   │       ├── supabase.ts        # Cliente Supabase configurado
│   │       ├── exportPdf.ts       # Utilitário para exportar CV como PDF
│   │       └── useCache.ts        # Hook para cache de dados
│   ├── .env.local.example
│   └── package.json
│
├── backend/                   # FastAPI v0.111.0 + Python 3.11+
│   ├── app/
│   │   ├── main.py                # Entrypoint — middleware CORS e routers
│   │   ├── config.py              # Pydantic Settings — variáveis .env
│   │   ├── database.py            # Cliente Supabase Singleton
│   │   ├── knowledge/
│   │   │   └── gupy.pdf           # Contexto para IA sobre mercado
│   │   ├── routers/               # Blueprints FastAPI
│   │   │   ├── auth.py            # GET /auth/status — info sessão
│   │   │   ├── profile.py         # GET/PUT /profile/me — dados usuário
│   │   │   ├── cv.py              # POST /cv/upload, /cv/generate — parsing e geração
│   │   │   ├── professional_profile.py # Gerenciamento de experiências, skills
│   │   │   ├── analysis.py        # POST /analysis/compatibility — score IA
│   │   │   └── applications.py    # CRUD /applications — kanban
│   │   ├── services/              # Lógica de negócio
│   │   │   ├── ai_service.py      # Integração Google Gemini (geração e análise)
│   │   │   ├── knowledge_loader.py# Carrega contexto PDF para prompts IA
│   │   │   └── pdf_parser.py      # Extrai texto de PDF via PyMuPDF
│   │   └── models/                # Schemas Pydantic
│   │       ├── cv.py              # Request/Response models CV
│   │       ├── profile.py         # Request/Response models Perfil
│   │       └── __init__.py
│   ├── requirements.txt           # Dependências Python
│   ├── .env.example               # Template variáveis ambiente
│   └── .venv/                     # Virtual environment (versionado em .gitignore)
│
├── supabase/                  # Schema PostgreSQL + RLS
│   ├── 01-Core/
│   │   └── 01-Profiles-and-Auth.sql    # Tabela profiles + triggers auth
│   ├── 02-Content/
│   │   └── 02-CV-and-Career-Data.sql  # CVs, experiences, education, skills, etc
│   ├── 03-Analysis/
│   │   └── 03-Job-Analysis-and-Apps.sql # job_postings, analyses, applications
│   ├── 04-Security/
│   │   └── 04-Storage-and-RLS.sql     # RLS policies e storage buckets
│   └── README.md
│
├── .gitignore
└── README.md
```

---

## 📊 Arquitetura do Sistema

### Frontend (Next.js 14)
- **Framework:** Next.js 14 com App Router (Server Components)
- **Autenticação:** Supabase Auth + OAuth GitHub
- **Tipos:** TypeScript 5.4
- **Estilos:** Tailwind CSS 3.4 + Lucide React (ícones)
- **Funcionalidades:**
  - Fluxo de onboarding completo em 4 etapas
  - Upload e processamento de CV (PDF)
  - Formulários reativos com validação
  - Exportação de CV em PDF (html2canvas + jsPDF)
  - Cache de dados com hook customizado
  - Integração com FastAPI backend

### Backend (FastAPI 0.111)
- **Framework:** FastAPI com validação automática
- **Servidor:** Uvicorn com hot-reload
- **Cores da API:**
  - **Autenticação:** Validação de tokens via Supabase
  - **Geração CV:** Upload → Parse PDF → Análise IA Gemini → Geração CT otimizada
  - **Análise:** Comparação CV vs Vaga com score de compatibilidade
  - **Perfil:** CRUD de dados profissionais (experiências, skills, idiomas)
  - **Kanban:** Gerenciamento de candidaturas e status

- **Integrações IA:**
  - **Google Gemini 2.5 Flash:** Geração de CVs otimizados
  - **Gemini 2.5 Flash Lite:** Análises e sugestões
  - **Groq (opcional):** Alternativa mais rápida

### Banco de Dados (Supabase PostgreSQL)
- **Tabelas Core:**
  - `profiles` — Dados cadastrais + onboarding status
  - `cvs` — Histórico de CVs enviados
  - `experiences` — Histórico profissional
  - `education` — Formação acadêmica
  - `skills` — Habilidades técnicas com categorias
  - `certifications` — Certificações profissionais
  - `languages` — Idiomas
  - `projects` — Portfolio/projetos

- **Tabelas Análise IA:**
  - `job_postings` — Vagas a analisar
  - `generated_cvs` — CVs gerados por IA (versionados)
  - `compatibility_analyses` — Scores com resultados IA
  - `applications` — Kanban de candidaturas (4 status)

- **Segurança:** Policies RLS por usuário + Storage bucket protegido

---

## 🔄 Fluxos Principais

### 1️⃣ Onboarding & Autenticação
```
GitHub OAuth → Supabase Auth → Trigger cria perfil → Redirect onboarding → Coleta dados → Dashboard
```

### 2️⃣ Geração de CV Otimizado
```
Upload PDF → FastAPI extrai texto → Gemini analisa → Gera CV customizado → Frontend exporta PDF
```

### 3️⃣ Análise de Compatibilidade
```
Descrição vaga → Backend busca snapshot perfil → Gemini compara → Score + feedback → Frontend exibe
```

### 4️⃣ Kanban de Candidaturas
```
Usuário cria application → Status inicial "applied" → Siga progresso → Drag-drop entre colunas
```

---

## 🛠 Dependências Principais

### Frontend
```json
{
  "next": "14.2.3",
  "react": "18.3.1",
  "@supabase/auth-helpers-nextjs": "0.10.0",
  "tailwindcss": "3.4.3",
  "lucide-react": "0.378.0",
  "html2canvas": "1.4.1",        // Export para PDF
  "jspdf": "4.2.0",              // Geração de PDF
  "react-markdown": "10.1.0",     // Render Markdown
  "react-dropzone": "14.2.3"      // Upload arrasta-solta
}
```

### Backend
```
fastapi==0.111.0              # Web framework
uvicorn[standard]==0.29.0     # ASGI server
pydantic==2.7.0               # Validação dados
python-dotenv==1.0.1          # Variáveis env
supabase==2.7.4               # Cliente PostgreSQL
google-generativeai==0.7.0    # Gemini API
groq==0.9.0                   # Groq API (alternativa)
pymupdf==1.24.0               # Parse PDF
python-docx==1.1.0            # Gerar docx (futuro)
httpx==0.27.0                 # Cliente HTTP async
```

---

## 📝 Endpoints Principais

### Auth
- `GET /auth/status` — Valida token atual

### Profile
- `GET /profile/me` — Dados pessoais
- `PUT /profile/me` — Atualiza perfil
- `POST /profile/me/avatar` — Upload avatar

### CV
- `POST /cv/upload` — Recebe PDF e extrai texto
- `POST /cv/generate` — Gera CV otimizado baseado em vaga
- `GET /cv/history` — Lista CVs gerados (com versões)

### Análise IA
- `POST /analysis/compatibility` — Score de compatibilidade CV vs Vaga
- `GET /analysis/suggestions` — Sugestões de melhoria no perfil

### Aplicações
- `POST /applications` — Cria novo kanban card
- `GET /applications` — Lista com filtro por status
- `PATCH /applications/{id}` — Muda status (applied → interview → offer → rejected)

---

## 🔐 Variáveis de Ambiente Detalhadas

### Backend (.env)
```env
# Google Gemini API
GEMINI_API_KEY=your_google_ai_studio_key
# Obter em: https://aistudio.google.com/app/apikey

# Groq API (opcional — alternativa rápida)
GROQ_API_KEY=your_groq_api_key
# Obter em: https://console.groq.com

# Supabase
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_SERVICE_KEY=sua_service_role_key_bem_longa
# Obter em: Supabase Dashboard → Settings → API → Service Role Key

# Frontend
FRONTEND_URL=http://localhost:3000
# Usado para CORS — mude em produção para seu domínio
```

### Frontend (.env.local)
```env
# Supabase (chaves públicas)
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima_publica
# Obter em: Supabase Dashboard → Settings → API → Anonimous Key

# Backend
NEXT_PUBLIC_API_URL=http://localhost:8000
# Em produção: https://seu-backend.com
```

---

## 📐 Modelagem de Dados (Supabase)

### Tabela: profiles
```sql
id              uuid           -- PK, referencia auth.users.id
full_name       text           -- Nome completo do usuário
email           text           -- Email
avatar_url      text           -- URL avatar (GitHub)
city            text           -- Cidade
state           text           -- Estado
country         text default 'Brasil'
phone           text           -- Telefone
job_type        text[] default '{}'  -- Array de tipos de emprego desejado
linkedin_url    text
github_url      text
portfolio_url   text
onboarding_done boolean default false    -- Flag completou wizard
profile_complete boolean default false   -- Flag perfil completo
created_at      timestamptz
updated_at      timestamptz (trigger automático)
```

### Tabela: experiences
```sql
id              uuid
user_id         uuid → profiles.id
job_title       text           -- ej: "Senior Developer"
company         text
location        text
start_date      date
end_date        date           -- NULL se atual
is_current      boolean        -- Trabalho atual?
description     text
achievements    text[]         -- Array de realizações
technologies    text[]         -- Stack usado
created_at      timestamptz
```

### Tabela: generated_cvs
```sql
id              uuid
user_id         uuid
cv_id           uuid → cvs.id (referência CV original)
job_id          uuid → job_postings.id (vaga alvo)
content_md      text           -- Markdown do CV gerado
ai_model        text default 'gemini-1.5-flash'
version         int default 1  -- Versão da geração
created_at      timestamptz
```

### Tabela: compatibility_analyses
```sql
id              uuid
user_id         uuid
job_title       text
company         text
job_description text
score           int            -- Score 0-100
nivel           text           -- "alto", "médio", "baixo"
result_json     jsonb          -- { matches: [], gaps: [], suggestions: [] }
job_hash        text           -- Hash para evitar análises duplicadas
created_at      timestamptz
```

### Tabela: applications (Kanban)
```sql
id              uuid
user_id         uuid
job_title       text
company         text
status          text           -- applied, interview, offer, rejected
cv_id           uuid → generated_cvs.id
applied_at      date
position        int            -- Ordem no kanban
created_at      timestamptz
updated_at      timestamptz
```

---

## 🧪 Testando a API (Exemplos)

### Usando cURL

**1. Upload de CV:**
```bash
curl -X POST http://localhost:8000/cv/upload \
  -H "Authorization: Bearer SEU_TOKEN" \
  -F "file=@seu_cv.pdf"
```

**2. Gerar CV otimizado:**
```bash
curl -X POST http://localhost:8000/cv/generate \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": "Procuramos developer senior com experiência em FastAPI...",
    "job_title": "Senior Backend Developer",
    "company": "TechCorp"
  }'
```

**3. Análise de compatibilidade:**
```bash
curl -X POST http://localhost:8000/analysis/compatibility \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": "Descrição completa da vaga..."
  }'
```

### Usando JavaScript (Frontend)

```typescript
// lib/api.ts - Cliente HTTP exemplo

export async function uploadCV(file: File, token: string) {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await fetch('http://localhost:8000/cv/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  })
  
  return response.json()
}

export async function generateCV(jobDescription: string, token: string) {
  const response = await fetch('http://localhost:8000/cv/generate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ job_description: jobDescription })
  })
  
  return response.json()
}
```

---

## 📚 Documentações Importantes

- **Next.js 14:** [nextjs.org/docs](https://nextjs.org/docs)
- **FastAPI:** [fastapi.tiangolo.com](https://fastapi.tiangolo.com)
- **Supabase:** [supabase.com/docs](https://supabase.com/docs)
- **Google Gemini API:** [ai.google.dev](https://ai.google.dev)
- **Tailwind CSS:** [tailwindcss.com/docs](https://tailwindcss.com/docs)

---

## Solução de problemas comuns no Ubuntu

**Erro de permissão no pip:**
```bash
# Use sempre o ambiente virtual — nunca instale com sudo
source .venv/bin/activate
pip install -r requirements.txt
```

**Porta já em uso:**
```bash
# Ver qual processo está usando a porta
sudo lsof -i :8000
sudo lsof -i :3000

# Encerrar pelo PID mostrado
kill -9 <PID>
```

**`python` não reconhecido (apenas `python3`):**
```bash
# Crie um alias permanente
echo "alias python=python3" >> ~/.bashrc
source ~/.bashrc
```

**`npm install` com erros de permissão:**
```bash
# Nunca use sudo com npm — limpe o cache e tente de novo
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**CORS erro no frontend:**
```
Access-Control-Allow-Origin missing
```
Solução: Verifique se `FRONTEND_URL` no `.env` do backend está correto e se o frontend está rodando na porta especificada.

**Token JWT inválido:**
```
Token não fornecido ou expirado
```
Solução: Faça logout e login novamente. Os tokens têm expiração — o Supabase renova automaticamente.

**Storage não encontra arquivo:**
Solução: Verifique se o bucket `cvs` existe em Supabase Storage e se tem RLS policy para o usuário.

---

## 👤 Autor & Contribuições

- **Desenvolvido:** Bernardo Heckler  
- **Repositório:** [github.com/bernardoHeckler/Enhanced_CV](https://github.com/bernardoHeckler/Enhanced_CV)

Para contribuir:
1. Faça um **fork** do repositório
2. Crie uma **branch** para sua feature (`git checkout -b feature/sua-feature`)
3. Commit suas mudanças (`git commit -am 'Adiciona feature X'`)
4. Push para a branch (`git push origin feature/sua-feature`)
5. Abra um **Pull Request**

---