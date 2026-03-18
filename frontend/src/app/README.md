# App — Rotas do Next.js 14

Todas as rotas seguem o **App Router** do Next.js 14. Cada pasta com `page.tsx` é uma rota pública; pastas com `route.ts` são API routes (route handlers).

---

## Mapa de rotas

| Rota | Arquivo | Acesso | Descrição |
|------|---------|--------|-----------|
| `/` | `page.tsx` | Público | Redireciona para `/dashboard` ou `/auth` |
| `/auth` | `auth/page.tsx` | Público | Login, cadastro, esqueci senha |
| `/auth/callback` | `auth/callback/route.ts` | Público | Handler PKCE — troca code por sessão |
| `/auth/reset-password` | `auth/reset-password/page.tsx` | Público | Formulário de nova senha |
| `/auth/reset-callback` | `auth/reset-callback/route.ts` | Público | Handler exclusivo reset de senha |
| `/onboarding` | `onboarding/page.tsx` | Autenticado | Wizard de primeiro acesso |
| `/dashboard` | `dashboard/page.tsx` | Autenticado | Visão geral com stats e gráficos |
| `/generate` | `generate/page.tsx` | Autenticado | Wizard de geração de CV (4 passos) |
| `/pro-profile` | `pro-profile/page.tsx` | Autenticado | Perfil profissional com sidebar |
| `/profile` | `profile/page.tsx` | Autenticado | Dados pessoais e avatar |
| `/analysis` | `analysis/page.tsx` | Autenticado | Compatibilidade e sugestões IA |
| `/kanban` | `kanban/page.tsx` | Autenticado | Kanban de candidaturas |
| `/history` | `history/page.tsx` | Autenticado | Histórico de CVs gerados |
| `/settings` | `settings/page.tsx` | Autenticado | Configuração de modelos de IA |

---

## Guard de rotas

O `middleware.ts` protege todas as rotas autenticadas. Rotas públicas estão explicitamente listadas em `PUBLIC_ROUTES`:

```typescript
const PUBLIC_ROUTES = [
  '/auth',
  '/auth/callback',
  '/auth/reset-password',
  '/auth/reset-callback',
]
```

Usuário sem sessão → redireciona para `/auth`.  
Usuário com sessão tentando acessar `/auth` → redireciona para `/dashboard`.

---

## Fluxo de autenticação PKCE

```
1. Login no /auth
2. Supabase gera code → redireciona para /auth/callback?code=XXX
3. callback/route.ts chama exchangeCodeForSession(code)
4. Verifica onboarding_done → redireciona para /onboarding ou /dashboard
```

---

## Padrão de páginas

Todas as páginas seguem a mesma estrutura:

```tsx
'use client'

// 1. useState para loading, error, dados
// 2. useEffect para carregar dados via fetch com token
// 3. Skeleton enquanto loading=true
// 4. Conteúdo principal
// 5. Header padrão (logo + nav + voltar)
```

---

## Deep links suportados

- `/pro-profile?section=skills` — abre direto na seção de skills
- `/analysis?tab=suggestions` — abre na aba de sugestões
