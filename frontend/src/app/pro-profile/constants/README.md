# `constants/`

Dados estáticos da rota `/pro-profile`.

## O que fica aqui

| Export | Descrição |
|--------|-----------|
| `SENIORITY_LEVELS` | Opções de senioridade |
| `SKILL_LEVELS` | Opções de nível de skill |
| `LANGUAGE_LEVELS` | Opções de nível de idioma (CEFR) |
| `SKILL_CATEGORIES` | Categorias de habilidades |
| `DEGREE_TYPES` | Tipos de formação |
| `SECTIONS` | Config das seções da sidebar (ícone, label, subtitle) |
| `EMPTY_*` | Valores vazios para cada tipo (usados em `addItem`) |
| `INITIAL_DATA` | Estado inicial do perfil (target_job vazio + Português nativo) |

## Por que `EMPTY_*` são constantes e não objetos literais inline?

Garantem consistência: todos os campos são inicializados com o tipo correto.
Se `Experience` ganhar um novo campo, basta atualizar `EMPTY_EXP` — todos os
`addItem('experiences', ...)` ficam corretos automaticamente.
