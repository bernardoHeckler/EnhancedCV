# `components/`

Componentes React locais da rota `/analysis`.

> ⚠️ Estes componentes são **privados desta rota**. Se algum deles precisar ser
> usado em outra rota, mova para `src/components/` (componentes globais).

## Componentes

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `ScoreRing.tsx` | Visual puro | Anel SVG animado com score numérico e nível |
| `BreakdownBars.tsx` | Visual puro | Barras de progresso por dimensão do breakdown |
| `AnalysisCard.tsx` | Interativo | Card colapsável de análise salva no histórico |
| `CompatibilityTab.tsx` | Container | Tab completa de compatibilidade com vaga |
| `SuggestionsTab.tsx` | Container | Tab completa de sugestões de melhoria de perfil |

## Hierarquia

```
page.tsx
  ├── CompatibilityTab   (container — tem estado, chama hook)
  │     ├── ScoreRing    (leaf — sem estado)
  │     ├── BreakdownBars (leaf — sem estado)
  │     └── AnalysisCard  (leaf interativo — estado controlado pelo pai)
  │           └── BreakdownBars
  └── SuggestionsTab     (container — tem estado, chama hook)
```

## Padrão adotado

- **Componentes "leaf" (folha)**: recebem props, renderizam, sem efeitos.
- **Componentes "container"**: gerenciam estado local e chamam hooks de API.
- Props de callback (`onDelete`, `onExpand`) seguem o padrão `on + Verbo`.
