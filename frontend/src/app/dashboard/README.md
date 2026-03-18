# `/app/dashboard`

Página principal do **EnhancedCV** após o login.

Exibe um resumo da atividade do usuário: stats, atalhos para as principais features,
gráficos de performance, alerta de perfil incompleto e CVs recentes.

---

## Estrutura de arquivos

```
dashboard/
├── page.tsx                        ← entry point: layout + orquestração (THIN)
├── types/
│   └── index.ts                    ← tipos TypeScript + funções utilitárias puras
├── constants/
│   └── index.ts                    ← dados estáticos de UI (nav, CTAs, cores)
├── hooks/
│   └── useDashboardData.ts         ← toda a lógica de fetch (Supabase + API)
└── components/
    ├── DashboardHeader.tsx          ← header sticky com nav e logout
    ├── StatsGrid.tsx                ← 4 cards de métricas
    ├── CtaCards.tsx                 ← 3 botões de ação principal
    ├── AiFeatureCards.tsx           ← cards de acesso às features de IA
    ├── ProfileWarning.tsx           ← banner de perfil incompleto
    ├── ActivitySection.tsx          ← plataformas + CVs recentes
    └── Skeletons.tsx                ← placeholders de loading (StatsSkeleton, RecentsSkeleton)
```

---

## Fluxo de dados

```
useDashboardData
  ├── supabase.auth.getSession()         → auth + redirect se expirado
  ├── supabase profiles (cache 5min)     → userName, avatarUrl
  ├── GET /analysis/dashboard-stats      → stats (cache 60s)
  └── GET /analysis/profile-missing-sections → missingSections (cache 5min)
```

O hook usa `fetchWithCache` (`@/lib/useCache`) — se os dados já estão em cache,
o loading é liberado imediatamente (UX percebida como instantânea).

---

## Dependências externas

| Dependência | Uso |
|-------------|-----|
| `@/lib/supabase` | Auth + query de perfil |
| `@/lib/useCache` | Cache em memória com TTL |
| `@/components/DashboardCharts` | Componente global de gráficos |
| `NEXT_PUBLIC_API_URL` | Base URL da API FastAPI |
| `lucide-react` | Ícones |

---

## Decisões de arquitetura

- **`constants/`** separado de `types/`: dados estáticos de UI (arrays de links, cards)
  mudam por razões de produto, tipos mudam por razões de API. Separar evita conflitos.
- **`useDashboardData`** centraliza as 3 fontes de dados com caches diferentes (60s e 5min).
- **`ProfileWarning`** tem guard interno (`if complete return null`) —
  o pai não precisa saber quando renderizá-la.
- **Skeletons agrupados** num único arquivo por serem pequenos e sempre importados juntos.
