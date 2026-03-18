# `constants/`

Configuração estática do Kanban.

## `COLUMNS`

Array de `ColumnConfig` que define o visual e identidade de cada coluna.
**Alterar a ordem aqui muda a ordem de renderização no board.**

Para adicionar uma nova coluna (ex: "Em análise"):
1. Adicionar `'screening'` ao tipo `AppStatus` em `types/index.ts`
2. Adicionar o objeto de config em `COLUMNS` aqui
3. Pronto — o board renderiza a nova coluna automaticamente

## `EDIT_FIELDS`

Array de configuração dos campos do formulário de edição.
Usado por `EditModal` para renderizar os inputs dinamicamente.
