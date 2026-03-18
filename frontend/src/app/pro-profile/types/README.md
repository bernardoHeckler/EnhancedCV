# `types/`

Tipos + utilitários puros da rota `/pro-profile`.

## Funções exportadas

| Função | Descrição |
|--------|-----------|
| `toMonthInput(d)` | Converte ISO date para `YYYY-MM` (compatível com `<input type="month">`) |
| `countItems(data, id)` | Conta itens preenchidos de uma seção (para badges da sidebar) |

## Por que `countItems` fica aqui e não nos componentes?

Porque depende dos tipos (`ProfileData`, `SectionId`) e não tem estado.
Colocar em `types/` garante que a lógica de contagem e os tipos evoluam juntos.
