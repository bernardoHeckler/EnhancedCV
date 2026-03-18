# `/app/analysis`

Rota de **Análise IA** do EnhancedCV.

Oferece duas funcionalidades principais, cada uma numa tab:

| Tab | Descrição |
|-----|-----------|
| `compatibility` | Analisa o match do perfil do usuário com uma vaga colada |
| `suggestions` | Gera sugestões da IA para melhorar o perfil profissional |

---

## Estrutura de arquivos

```
analysis/
├── page.tsx                     ← entry point: layout + controle de tabs (THIN)
├── types/
│   └── index.ts                 ← tipos TypeScript + constantes + scoreColor()
├── hooks/
│   └── useAnalysisApi.ts        ← todas as chamadas de API centralizadas
└── components/
    ├── ScoreRing.tsx             ← SVG circular de score (visual puro)
    ├── BreakdownBars.tsx         ← barras de progresso por dimensão
    ├── AnalysisCard.tsx          ← card colapsável do histórico
    ├── CompatibilityTab.tsx      ← tab "Compatibilidade com vaga"
    └── SuggestionsTab.tsx        ← tab "Melhorar meu perfil"
```

---

## Fluxo de dados

```
page.tsx
  └── CompatibilityTab / SuggestionsTab
        └── useAnalysisApi (hook)
              └── /analysis/compatibility  (POST, GET history, DELETE)
              └── /analysis/suggestions    (GET, POST refresh)
```

A autenticação é feita via `supabase.auth.getSession()` — o token JWT é
injetado em cada request como `Authorization: Bearer <token>`.

---

## Dependências externas

- `@/lib/supabase` — cliente Supabase (auth)
- `lucide-react` — ícones
- `next/navigation` — `useRouter`, `useSearchParams`
- `NEXT_PUBLIC_API_URL` — variável de ambiente apontando para a API FastAPI

---

## Decisões de arquitetura

- **`page.tsx` thin**: só layout e controle de tab. Zero lógica de negócio.
- **Hook de API isolado**: `useAnalysisApi` centraliza todos os fetches, facilitando mock em testes.
- **Tipos separados**: `types/index.ts` é a "fonte da verdade" dos shapes de dados — espelha o contrato do backend.
- **Componentes visuais puros**: `ScoreRing` e `BreakdownBars` não têm estado nem efeitos. Recebem props e renderizam.
