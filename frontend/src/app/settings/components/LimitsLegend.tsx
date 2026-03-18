// ── components/LimitsLegend.tsx ───────────────────────────────────────────
// Card com a legenda de limites diários (RPD) por modelo.
// Componente visual puro — sem estado, sem efeitos.

import { Zap } from 'lucide-react'
import { LIMITS_LEGEND } from '../constants'

export function LimitsLegend() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-4 h-4 text-amber-500" />
        <h3 className="text-sm font-semibold text-gray-900">Limites diários (RPD)</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {LIMITS_LEGEND.map(({ name, rpd, color }) => (
          <div key={name} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors">
            <div className={`w-2.5 h-2.5 rounded-full ${color} shrink-0`} />
            <span className="text-sm text-gray-700 truncate flex-1">{name}</span>
            <span className="text-sm font-semibold text-gray-900 shrink-0">
              {rpd.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
