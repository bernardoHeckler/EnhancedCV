// ── components/StatPills.tsx ──────────────────────────────────────────────
// Barra de pills com contagem por coluna (exibida abaixo do header).
// Componente visual puro — sem estado, sem efeitos.

import { COLUMNS } from '../constants'
import type { Application, AppStatus } from '../types'

type Props = {
  apps: Application[]
}

export function StatPills({ apps }: Props) {
  function count(status: AppStatus) {
    return apps.filter(a => a.status === status).length
  }

  return (
    <div className="bg-white border-b border-gray-100 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
        {COLUMNS.map(col => (
          <div
            key={col.id}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-100 bg-gray-50 shrink-0"
          >
            <span className={`w-2 h-2 rounded-full ${col.dot}`} />
            <span className="text-xs text-gray-600 font-medium">{col.label}</span>
            <span className="text-xs font-bold text-gray-900">{count(col.id)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
