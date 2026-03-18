# `constants/`

Dados estáticos de UI da rota `/dashboard`.

## O que fica aqui

| Export | Descrição |
|--------|-----------|
| `NAV_LINKS` | Links do header com ícones e labels |
| `CTA_CARDS` | Configuração dos 3 cards de ação principal |
| `AI_FEATURE_CARDS` | Cards de acesso às features de IA |
| `PLATFORM_COLORS` | Mapeamento de plataforma → classes Tailwind |

## Por que separar de `types/`?

Constantes de UI mudam por razões de **produto** (nova rota, novo ícone).
Tipos mudam por razões de **API** (novo campo retornado pelo backend).
Misturar os dois significa que uma mudança de produto força a revisar contratos de dados — e vice-versa.

## Quando mover para outro lugar?

Se `NAV_LINKS` ou `PLATFORM_COLORS` começarem a ser usados em outras rotas,
mova para `src/constants/` (constantes globais do projeto).
