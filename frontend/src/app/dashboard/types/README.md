# `types/`

Contratos de dados + utilitários puros da rota `/dashboard`.

## O que fica aqui

- **Tipos TypeScript** que espelham o shape da API (`DashboardStats`, `RecentCV`, etc.)
- **Funções puras** sem efeitos colaterais: `scoreColorClass()`, `profilePercent()`

## Por que funções puras aqui e não em `utils/`?

Estas funções são **exclusivas desta rota** e dependem dos tipos locais.
Se passarem a ser usadas em outras rotas, mova para `src/lib/` ou `src/utils/`.
