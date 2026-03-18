# `types/`

Contratos de dados da rota `/kanban`.

## Exports

| Export | Descrição |
|--------|-----------|
| `AppStatus` | Union type dos 4 status possíveis |
| `Application` | Shape de uma candidatura |
| `NewCardForm` | Shape do formulário de adição |
| `emptyForm()` | Factory que retorna um form vazio com data de hoje |

## Por que `emptyForm()` é uma função e não uma constante?

Se fosse `const EMPTY_FORM = { applied_at: '2024-01-01' }`, a data ficaria
congelada no momento do build. Como função, `new Date()` é avaliado no momento
da chamada — garantindo sempre a data atual.
