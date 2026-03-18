# `components/`

Componentes React privados da rota `/dashboard`.

> ⚠️ Privados desta rota. Se precisar reusar em outra rota, mova para `src/components/`.

## Componentes

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `DashboardHeader.tsx` | Visual + nav | Header sticky com logo, links e logout |
| `StatsGrid.tsx` | Visual puro | 4 cards de métricas |
| `CtaCards.tsx` | Visual puro | 3 botões de ação principal |
| `AiFeatureCards.tsx` | Visual puro | Cards de acesso às features de IA |
| `ProfileWarning.tsx` | Visual com guard | Banner de perfil incompleto (auto-oculta) |
| `ActivitySection.tsx` | Visual com guard | Plataformas + CVs recentes (oculta se sem CVs) |
| `Skeletons.tsx` | Visual puro | `StatsSkeleton` e `RecentsSkeleton` agrupados |

## Padrão adotado

- **Guards internos**: `ProfileWarning` e `ActivitySection` retornam `null`
  por conta própria quando não há dados relevantes. O `page.tsx` não precisa
  de lógica condicional extra para isso.
- **Props mínimas**: cada componente recebe apenas o que precisa — não `stats` inteiro
  quando poderia receber apenas o campo relevante (exceto onde seria premature optimization).
- **Skeletons agrupados**: `StatsSkeleton` e `RecentsSkeleton` vivem no mesmo arquivo
  pois são pequenos e sempre importados juntos.
