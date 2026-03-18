# `components/`

Componentes do Kanban.

## Componentes

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `KanbanCard.tsx` | Interativo local | Card com menu ⋮ (estado do menu é local) |
| `KanbanColumn.tsx` | Container visual | Coluna com header, cards e form inline |
| `EditModal.tsx` | Modal | Bottom sheet/dialog de edição |
| `MoveModal.tsx` | Modal | Bottom sheet/dialog de movimentação |
| `StatPills.tsx` | Visual puro | Pills de contagem por coluna |

## Padrão de modais

`EditModal` e `MoveModal` usam o padrão **"click no overlay fecha"**:
- `onPointerDown` no overlay chama `onClose`
- `onPointerDown` no conteúdo chama `e.stopPropagation()` para não fechar

Em mobile, renderizam como bottom sheets (alinhados na base).
Em desktop, renderizam centralizados.
