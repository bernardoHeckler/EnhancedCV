# `/app/pricing`

Página de preços do EnhancedCV.

Página estática — sem fetch, sem hook externo.
Estado mínimo: `showUpgrade` (boolean) para o modal de upgrade.

---

## Estrutura de arquivos

```
pricing/
├── page.tsx          ← layout completo + controle do modal
└── constants/
    └── index.ts      ← FREE_FEATURES, PRO_FEATURES, FAQ_ITEMS, HIGHLIGHT_FEATURES
```

---

## Decisão de arquitetura

Página simples → estrutura simples. Sem `hooks/`, `components/` ou `types/`
próprios — seria over-engineering para uma página estática.

Quando extrair componentes? Se os cards de plano ganharem lógica dinâmica
(ex: preço variável por cupom, toggle anual/mensal), crie `components/PlanCard.tsx`.
