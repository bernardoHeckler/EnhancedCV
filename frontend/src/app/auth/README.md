# `/app/auth`

Módulo de autenticação do EnhancedCV.

Cobre login, cadastro, recuperação de senha e callbacks OAuth/PKCE.

---

## Estrutura de arquivos

```
auth/
├── page.tsx                          ← login / signup / esqueci senha
├── types/
│   └── index.ts                      ← Mode, PageState
├── lib/
│   ├── passwordStrength.ts           ← getPasswordStrength() + PASSWORD_CRITERIA
│   └── supabaseServerClient.ts       ← makeSupabaseServerClient() (server-only)
├── hooks/
│   └── useAuthForm.ts                ← estado + OAuth + email/senha + traduções
├── components/
│   ├── GoogleIcon.tsx                ← SVG do logo Google
│   └── PasswordStrengthBar.tsx       ← barra de força + checklist de critérios
├── callback/
│   └── route.ts                      ← Route Handler: login, signup, reset
├── reset-callback/
│   └── route.ts                      ← Route Handler: exclusivo para reset de senha
└── reset-password/
    └── page.tsx                      ← formulário de nova senha
```

---

## Fluxo de autenticação

```
OAuth (Google/GitHub)
  → /auth/callback/route.ts
  → exchangeCodeForSession
  → dest(): /onboarding ou /dashboard

Email/Senha → Supabase direto → /dashboard

Esqueci senha
  → resetPasswordForEmail(redirectTo: /auth/reset-callback)
  → /auth/reset-callback/route.ts
  → exchangeCodeForSession
  → /auth/reset-password
  → updateUser({ password })
  → signOut + redirect /auth
```

---

## Por que dois callbacks? (`/callback` e `/reset-callback`)

`/callback` lida com login, signup e recovery. Quando `type === 'recovery'`,
redireciona para `/reset-password`. Se misturado num callback só,
o tratamento de erros para cada tipo fica acoplado.
`/reset-callback` é especializado: qualquer erro → link expirado.

---

## Dependências externas

| Dependência | Uso |
|-------------|-----|
| `@supabase/ssr` | `createServerClient` para Route Handlers |
| `@/lib/supabase` | Cliente browser para componentes client |
| `lucide-react` | Ícones |
