# Frontend — EnhancedCV

Interface web construída com **Next.js 14 App Router + TypeScript + Tailwind CSS**.

**URL em produção:** `https://enhanced-cv-iota.vercel.app`  
**Deploy:** Vercel — automático a cada push na branch `main`

---

## Estrutura

```
frontend/
├── src/
│   ├── app/                    # Rotas (App Router do Next.js 14)
│   │   ├── layout.tsx          # Layout raiz — fonte, metadata
│   │   ├── page.tsx            # Rota / — redireciona para /auth ou /dashboard
│   │   ├── globals.css         # Estilos globais + classes utilitárias Tailwind
│   │   ├── auth/               # Login, cadastro, reset de senha
│   │   ├── onboarding/         # Wizard de primeiro acesso (4 etapas)
│   │   ├── dashboard/          # Dashboard com stats e gráficos
│   │   ├── generate/           # Geração de CV com IA (wizard 4 passos)
│   │   ├── pro-profile/        # Perfil profissional (sidebar + seções)
│   │   ├── profile/            # Dados pessoais e avatar
│   │   ├── analysis/           # Compatibilidade e sugestões de perfil
│   │   ├── kanban/             # Quadro kanban de candidaturas
│   │   ├── history/            # Histórico de CVs gerados
│   │   └── settings/           # Configuração de modelos de IA
│   ├── components/             # Componentes reutilizáveis
│   ├── lib/                    # Utilitários, cliente API, Supabase
│   ├── middleware.ts            # Guard de rotas — redireciona não autenticados
│   └── hooks/                  # Hooks customizados
├── tailwind.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

## Setup local

```bash
cd frontend
npm install

# Configurar variáveis
cp .env.local.example .env.local
# Preencher com as chaves do Supabase e URL do backend
nano .env.local

npm run dev
# Acesse: http://localhost:3000
```

---

## Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=       # Supabase → Settings → API → Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase → Settings → API → anon public key
NEXT_PUBLIC_API_URL=            # http://localhost:8000 em dev
```

---

## Autenticação

Gerenciada pelo **Supabase Auth** com `@supabase/ssr`:

- `src/lib/supabase.ts` — `createBrowserClient` para uso em Client Components
- `src/middleware.ts` — `createServerClient` para guard de rotas no Edge
- `src/app/auth/callback/route.ts` — Troca o `code` PKCE por sessão após login
- `src/app/auth/reset-callback/route.ts` — Handler exclusivo do reset de senha

---

## Padrões de código

**Componentes:** todos são Client Components (`'use client'`) — não há Server Components de dados, o fetch é feito via `useEffect` + API REST do backend.

**Loading states:** todas as páginas têm skeleton loaders (`animate-pulse`) em vez de spinners isolados.

**Responsividade:** mobile-first com breakpoints `sm:` e `lg:` do Tailwind. Kanban usa scroll horizontal em mobile e grid em desktop.

**Classes utilitárias** definidas em `globals.css`:
```css
.card         /* container padrão com borda e sombra */
.btn-primary  /* botão azul padrão */
.btn-secondary /* botão cinza secundário */
.input-field  /* input/textarea padrão */
.skeleton     /* shimmer de loading */
```

---

## Scripts disponíveis

```bash
npm run dev    # desenvolvimento com hot reload
npm run build  # build de produção (TypeScript strict)
npm run lint   # ESLint
npm start      # servidor de produção (após build)
```

---

## Dependências principais

| Pacote | Versão | Uso |
|--------|--------|-----|
| `next` | 14.2.3 | Framework |
| `@supabase/ssr` | 0.9.0 | Auth client-side e server-side |
| `@supabase/supabase-js` | 2.99.1 | SDK do Supabase |
| `tailwindcss` | 3.4.3 | Estilos |
| `lucide-react` | 0.378.0 | Ícones |
| `react-markdown` | 10.1.0 | Render do CV em Markdown |
| `html2canvas` + `jspdf` | — | Exportação de CV para PDF |
| `react-dropzone` | 14.2.3 | Upload de PDF por drag & drop |
| `recharts` | 3.7.0 | Gráficos do dashboard |
