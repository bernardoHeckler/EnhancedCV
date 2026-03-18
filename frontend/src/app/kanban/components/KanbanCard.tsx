// ── components/KanbanCard.tsx ─────────────────────────────────────────────
// Card individual do Kanban.
// Gerencia apenas o estado do menu ⋮ (local).
// Todas as ações reais (edit, move, delete) são delegadas via callbacks.

import { useState } from 'react'
import {
  Building2, Calendar, ExternalLink,
  MoreVertical, Pencil, ArrowRight, Trash2
} from 'lucide-react'
import type { Application } from '../types'
import type { ColumnConfig } from '../constants'

type Props = {
  app:           Application
  col:           ColumnConfig
  onEdit:        () => void
  onMove:        () => void
  onDelete:      () => void
  onPointerDown: (e: React.PointerEvent, id: string) => void
}

export function KanbanCard({ app, col, onEdit, onMove, onDelete, onPointerDown }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div
      data-card-id={app.id}
      onPointerDown={e => onPointerDown(e, app.id)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm
                 hover:shadow-md hover:border-gray-200
                 transition-all duration-200 select-none
                 cursor-grab active:cursor-grabbing touch-none"
    >
      <div className="p-4">
        {/* Badge de plataforma + menu ⋮ */}
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.tagBg} ${col.tagText}`}>
            {app.platform || col.label}
          </span>

          <div className="relative" onPointerDown={e => e.stopPropagation()}>
            <button
              onClick={e => { e.stopPropagation(); setMenuOpen(o => !o) }}
              className="p-1 text-gray-300 hover:text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 top-7 z-50 bg-white border border-gray-100
                           rounded-xl shadow-lg py-1 min-w-36 overflow-hidden"
                onPointerDown={e => e.stopPropagation()}
              >
                <button onClick={() => { onEdit(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <Pencil className="w-3.5 h-3.5 text-gray-400" /> Editar
                </button>
                <button onClick={() => { onMove(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400" /> Mover para...
                </button>
                <div className="h-px bg-gray-100 mx-2 my-0.5" />
                <button onClick={() => { onDelete(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Título */}
        <p className="text-sm font-bold text-gray-900 leading-snug mb-3">{app.job_title}</p>

        {/* Preview das notas */}
        {app.notes && (
          <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed">{app.notes}</p>
        )}

        {/* Footer: empresa + data + link */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-2 min-w-0">
            {app.company && (
              <span className="text-xs text-gray-400 flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3 shrink-0" />
                <span className="truncate">{app.company}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {app.applied_at && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(app.applied_at + 'T12:00:00').toLocaleDateString('pt-BR', {
                  day: '2-digit', month: 'short',
                })}
              </span>
            )}
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={e => e.stopPropagation()}
                className="text-blue-400 hover:text-blue-600 transition-colors"
                title="Ver vaga"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
