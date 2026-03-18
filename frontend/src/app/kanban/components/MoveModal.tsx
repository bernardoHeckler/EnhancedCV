// ── components/MoveModal.tsx ──────────────────────────────────────────────
// Modal para mover candidatura entre colunas (alternativa ao drag & drop).
// Útil especialmente em mobile onde o drag é mais difícil.

import { ArrowRight } from 'lucide-react'
import { COLUMNS } from '../constants'
import type { Application, AppStatus } from '../types'

type Props = {
  app:      Application
  onMoveTo: (app: Application, targetStatus: AppStatus) => void
  onClose:  () => void
}

export function MoveModal({ app, onMoveTo, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onPointerDown={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative bg-white w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl shadow-2xl p-5 z-10"
        onPointerDown={e => e.stopPropagation()}
      >
        {/* Drag handle — mobile */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-3 sm:hidden" />
        <h3 className="font-bold text-gray-900 mb-0.5">Mover candidatura</h3>
        <p className="text-sm text-gray-500 mb-4 truncate">{app.job_title}</p>

        <div className="space-y-2">
          {COLUMNS.map(col => {
            const isCurrent = app.status === col.id
            return (
              <button
                key={col.id}
                onClick={() => onMoveTo(app, col.id)}
                disabled={isCurrent}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left
                  ${isCurrent
                    ? 'opacity-50 cursor-default bg-gray-50 border border-gray-100'
                    : 'border border-gray-100 hover:border-gray-200 hover:bg-gray-50 active:bg-gray-100'
                  }`}
              >
                <span className={`w-3 h-3 rounded-full shrink-0 ${col.dot}`} />
                <span className="text-sm font-semibold text-gray-800 flex-1">{col.label}</span>
                {isCurrent
                  ? <span className="text-xs text-gray-400">atual</span>
                  : <ArrowRight className="w-4 h-4 text-gray-300" />
                }
              </button>
            )
          })}
        </div>

        <button onClick={onClose} className="mt-4 w-full btn-secondary py-3">
          Cancelar
        </button>
      </div>
    </div>
  )
}
