// ── components/KanbanColumn.tsx ───────────────────────────────────────────
// Coluna do Kanban: header colorido, cards, formulário inline de adição.
// Recebe os cards e callbacks — não acessa o hook diretamente.

import { Plus, X, Loader2 } from 'lucide-react'
import { KanbanCard } from './KanbanCard'
import type { Application, AppStatus, NewCardForm } from '../types'
import type { ColumnConfig } from '../constants'

type Props = {
  col:           ColumnConfig
  cards:         Application[]
  isOver:        boolean             // coluna está sendo alvo de drag
  addingTo:      AppStatus | null
  form:          NewCardForm
  saving:        boolean
  onSetForm:     (updater: (f: NewCardForm) => NewCardForm) => void
  onStartAdd:    () => void
  onCancelAdd:   () => void
  onConfirmAdd:  () => void
  onEdit:        (app: Application) => void
  onMove:        (app: Application) => void
  onDelete:      (id: string) => void
  onPointerDown: (e: React.PointerEvent, id: string) => void
}

export function KanbanColumn({
  col, cards, isOver,
  addingTo, form, saving,
  onSetForm, onStartAdd, onCancelAdd, onConfirmAdd,
  onEdit, onMove, onDelete, onPointerDown,
}: Props) {
  const isAddingHere = addingTo === col.id

  return (
    <div
      data-col-id={col.id}
      className={`flex flex-col gap-3 transition-all duration-150 rounded-2xl
        ${isOver ? 'ring-2 ring-offset-2 ring-blue-400' : ''}`}
    >
      {/* Header colorido */}
      <div className={`flex items-center justify-between px-4 py-3 rounded-2xl ${col.headerBg} shadow-sm`}>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center bg-white/25 ${col.headerText}`}>
            {cards.length}
          </span>
          <span className={`text-sm font-bold ${col.headerText}`}>{col.label}</span>
        </div>
        <button
          onClick={onStartAdd}
          className={`w-7 h-7 rounded-full flex items-center justify-center bg-white/20 hover:bg-white/35 transition-colors ${col.headerText}`}
          title="Adicionar candidatura"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Indicador de drop */}
      {isOver && (
        <div className={`h-1 rounded-full ${col.dot} opacity-50 animate-pulse mx-2`} />
      )}

      {/* Cards */}
      <div className="flex flex-col gap-2.5 min-h-8">
        {cards.map(app => (
          <KanbanCard
            key={app.id}
            app={app}
            col={col}
            onEdit={() => onEdit(app)}
            onMove={() => onMove(app)}
            onDelete={() => onDelete(app.id)}
            onPointerDown={onPointerDown}
          />
        ))}
      </div>

      {/* Formulário inline de adição */}
      {isAddingHere ? (
        <div
          className="bg-white border border-gray-100 rounded-2xl p-4 space-y-2.5 shadow-sm"
          onPointerDown={e => e.stopPropagation()}
        >
          <p className="text-xs font-semibold text-gray-700 mb-1">Nova candidatura</p>

          <input className="input-field text-sm py-2" autoFocus
            value={form.job_title}
            onChange={e => onSetForm(f => ({ ...f, job_title: e.target.value }))}
            placeholder="Cargo *"
            onKeyDown={e => e.key === 'Enter' && onConfirmAdd()}
          />
          <input className="input-field text-sm py-2"
            value={form.company}
            onChange={e => onSetForm(f => ({ ...f, company: e.target.value }))}
            placeholder="Empresa"
          />
          <input className="input-field text-sm py-2"
            value={form.job_url}
            onChange={e => onSetForm(f => ({ ...f, job_url: e.target.value }))}
            placeholder="Link da vaga"
          />
          <input type="date" className="input-field text-sm py-2"
            value={form.applied_at}
            onChange={e => onSetForm(f => ({ ...f, applied_at: e.target.value }))}
          />
          <textarea className="input-field text-sm py-2 resize-none" rows={2}
            value={form.notes}
            onChange={e => onSetForm(f => ({ ...f, notes: e.target.value }))}
            placeholder="Notas (opcional)"
          />

          <div className="flex gap-2 pt-1">
            <button onClick={onCancelAdd} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Cancelar
            </button>
            <button
              onClick={onConfirmAdd}
              disabled={saving || !form.job_title.trim()}
              className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1.5"
            >
              {saving
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <Plus className="w-3.5 h-3.5" />
              }
              Adicionar
            </button>
          </div>
        </div>
      ) : (
        /* Botão fantasma — só aparece em colunas vazias */
        cards.length === 0 && (
          <button
            onClick={onStartAdd}
            className="flex items-center justify-center gap-2 py-6 border-2 border-dashed border-gray-200
                       rounded-2xl text-sm text-gray-400 hover:text-gray-600 hover:border-gray-300
                       hover:bg-white/60 transition-all"
          >
            <Plus className="w-4 h-4" /> Adicionar candidatura
          </button>
        )
      )}
    </div>
  )
}
