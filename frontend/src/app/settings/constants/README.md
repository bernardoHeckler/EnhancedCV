# `constants/`

Dados estáticos da rota `/settings`.

## `RPD_INFO`

Mapeamento nome do modelo → string de limite (ex: "1.500/dia").
Exibido inline nos cards de roteamento ao lado do nome do modelo.

## `LIMITS_LEGEND`

Array de itens para a legenda de limites no rodapé da página.
Inclui nome, RPD numérico e classe Tailwind do dot colorido.

**Nota:** se os limites mudarem (ex: Google alterar quotas),
basta atualizar este arquivo — nenhum componente precisa ser tocado.
