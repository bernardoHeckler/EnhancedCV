# Backend — EnhancedCV API

API REST construída com **FastAPI + Python 3.11**, responsável por toda a lógica de negócio: geração de CVs com IA, análise de compatibilidade, CRUD de perfil e kanban de candidaturas.

**URL em produção:** `https://enhancedcv-api.onrender.com`  
**Plano:** Render Starter ($7/mês) — sem cold start  
**Docs locais:** `http://localhost:8000/docs` (apenas em `ENVIRONMENT=development`)

---

## Estrutura

```
backend/
├── app/
│   ├── main.py                 # Entrypoint — CORS, middleware, routers
│   ├── config.py               # Pydantic Settings — lê variáveis do .env
│   ├── database.py             # Singleton do cliente Supabase
│   ├── middleware/
│   │   └── security.py         # Headers de segurança HTTP
│   ├── routers/                # Endpoints FastAPI (um arquivo por domínio)
│   ├── services/               # Lógica de negócio e integrações externas
│   ├── models/                 # Schemas Pydantic (request/response)
│   └── knowledge/
│       └── gupy.pdf            # Contexto injetado nos prompts de IA
├── requirements.txt
├── .env.example
└── README.md
```

---

## Setup local

```bash
cd backend

# Criar e ativar ambiente virtual
python3 -m venv .venv
source .venv/bin/activate          # Linux/Mac
# .venv\Scripts\activate           # Windows

# Instalar dependências
pip install -r requirements.txt

# Configurar variáveis
cp .env.example .env
nano .env                          # preencher com as chaves reais

# Rodar com hot-reload
uvicorn app.main:app --reload --port 8000
```

---

## Variáveis de ambiente

```env
GEMINI_API_KEY=          # Google AI Studio → aistudio.google.com/apikey
SUPABASE_URL=            # Supabase Dashboard → Settings → API
SUPABASE_SERVICE_KEY=    # Service Role Key (nunca expor no frontend)
FRONTEND_URL=            # http://localhost:3000 em dev / URL Vercel em prod
ENVIRONMENT=             # "development" habilita /docs | omitir em produção
```

---

## Modelos de IA em uso

| Modelo | Uso | Limite diário |
|--------|-----|---------------|
| `gemini-2.5-flash` | Geração de CV (principal) | 20 RPD |
| `gemini-2.5-flash-lite` | Análise e sugestões (fallback) | 20 RPD |

O `model_router.py` faz o roteamento automático com fallback quando há `ResourceExhausted`.

---

## Convenção de autenticação

Todos os endpoints protegidos recebem o header:
```
Authorization: Bearer <supabase_access_token>
```

O token é validado via `supabase.auth.get_user(token)` — não há sessão no backend, cada request é stateless.

---

## Deploy (Render)

Push para `main` no GitHub dispara o deploy automático via `render.yaml` na raiz do projeto.

```bash
# Ver logs em tempo real
# Render Dashboard → enhancedcv-api → Logs
```
