# `/app/kanban`

Rota de **gerenciamento de candidaturas** em formato Kanban do EnhancedCV.

Board com 4 colunas (Aplicado → Entrevista → Oferta → Rejeitado), drag & drop
via Pointer Events, e modais de adição/edição/movimentação.

---

## Estrutura de arquivos

```
kanban/
├── page.tsx                       ← entry point: conecta hooks + monta board
├── types/
│   └── index.ts                   ← AppStatus, Application, NewCardForm, emptyForm()
├── constants/
│   └── index.ts                   ← COLUMNS (config visual), EDIT_FIELDS
├── hooks/
│   ├── useKanban.ts               ← CRUD + estado dos modais + optimistic updates
│   └── useDrag.ts                 ← lógica completa de drag & drop via Pointer Events
└── components/
    ├── KanbanCard.tsx             ← card com menu ⋮ (edit/move/delete)
    ├── KanbanColumn.tsx           ← coluna com header, cards e form inline
    ├── EditModal.tsx              ← bottom sheet/dialog de edição
    ├── MoveModal.tsx              ← bottom sheet/dialog de movimentação
    └── StatPills.tsx              ← pills de contagem por coluna
```

---

## Fluxo de dados

```
useKanban
  ├── GET  /applications           → lista inicial
  ├── POST /applications           → adicionar card
  ├── PUT  /applications/:id       → editar card
  ├── DELETE /applications/:id     → deletar card (optimistic)
  └── PATCH /applications/:id/move → mover card (optimistic)

useDrag (independente)
  └── onDrop(cardId, targetStatus) → chama handleDrop do useKanban
```

---

## Decisões de arquitetura

- **`useDrag` separado**: lógica de Pointer Events é complexa e independente
  do domínio (não sabe nada de Applications). Pode ser reutilizado em qualquer
  outro drag & drop do projeto.

- **Dois hooks no `page.tsx`**: `useKanban` gerencia dados e estado de modais;
  `useDrag` gerencia o comportamento de arrastar. Cada um tem uma razão de mudar.

- **Optimistic update**: delete e move atualizam a UI imediatamente e revertem
  se a API falhar — a UX parece instantânea.

- **`COLUMNS` como constante**: adicionar uma nova coluna (ex: "Em análise") é
  uma mudança de 5 linhas em `constants/index.ts`, sem tocar em nenhum componente.
