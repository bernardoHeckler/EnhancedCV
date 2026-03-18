# `/app/settings`

Rota de **visualização da configuração de modelos de IA** do EnhancedCV.

Página read-only que exibe o roteamento de modelos Gemini por tarefa,
com modelo primário, fallback e limites diários (RPD).

---

## Estrutura de arquivos

```
settings/
├── page.tsx                    ← layout + orquestração (THIN)
├── types/
│   └── index.ts                ← RouteItem, Config, modelColor()
├── constants/
│   └── index.ts                ← RPD_INFO, LIMITS_LEGEND
├── hooks/
│   └── useSettings.ts          ← fetch da configuração (read-only)
└── components/
    ├── RouteCard.tsx            ← card de uma tarefa com roteamento
    └── LimitsLegend.tsx        ← legenda de limites RPD por modelo
```

---

## Fluxo de dados

```
useSettings
  └── GET /models/config  →  Config { routing[], strategy, description }
```

Rota read-only — não há mutations nem estado de formulário.

---

## Dependências externas

| Dependência | Uso |
|-------------|-----|
| `@/lib/supabase` | Auth session |
| `NEXT_PUBLIC_API_URL` | Base URL da API FastAPI |

---

## Nota sobre `modelColor`

`modelColor` está em `types/` porque é uma função pura que deriva informação
visual a partir de um tipo de dado (`RouteItem.primary`). Se outros componentes
do projeto precisarem colorir modelos Gemini, mova para `src/lib/modelUtils.ts`.
