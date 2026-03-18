// ── components/RouteCard.tsx ──────────────────────────────────────────────
// Card de uma tarefa com modelo primário, fallback e parâmetros.
// Componente visual puro — sem estado, sem efeitos.

import { ArrowRight, CheckCircle2, AlertTriangle, Zap } from 'lucide-react'
import { modelColor, type RouteItem } from '../types'
import { RPD_INFO } from '../constants'

type Props = {
  item: RouteItem
}

export function RouteCard({ item }: Props) {
  const primary  = modelColor(item.primary)
  const fallback = modelColor(item.fallback)

  return (
    <div className="group rounded-2xl border border-gray-200 bg-white p-5 hover:border-gray-300 hover:shadow-md transition-all duration-200">

      {/* Cabeçalho */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm font-semibold text-gray-900">{item.task_label}</p>
          <p className="text-xs text-gray-500 mt-0.5">Task ID: {item.task}</p>
        </div>
        <Zap className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* Fluxo de roteamento: primário → fallback */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border-2 text-xs font-medium ${primary.bg}`}>
          <CheckCircle2 className={`w-4 h-4 shrink-0 ${primary.text}`} />
          <span className={primary.text}>{item.primary}</span>
          {RPD_INFO[item.primary] && (
            <span className="text-gray-400 font-normal ml-1">{RPD_INFO[item.primary]}</span>
          )}
        </div>

        <div className="flex items-center gap-2 text-gray-300">
          <ArrowRight className="w-4 h-4" />
          <span className="text-xs text-gray-400 font-medium">fallback</span>
        </div>

        <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border-2 text-xs font-medium ${fallback.bg}`}>
          <AlertTriangle className={`w-4 h-4 shrink-0 ${fallback.text}`} />
          <span className={fallback.text}>{item.fallback}</span>
          {RPD_INFO[item.fallback] && (
            <span className="text-gray-400 ml-1">{RPD_INFO[item.fallback]}</span>
          )}
        </div>
      </div>

      {/* Parâmetros */}
      <div className="flex gap-6 text-xs mt-4 pt-4 border-t border-gray-100">
        <div>
          <span className="text-gray-500">Max tokens</span>
          <p className="font-semibold text-gray-900 mt-1">{item.max_tokens.toLocaleString()}</p>
        </div>
        <div>
          <span className="text-gray-500">Temperatura</span>
          <p className="font-semibold text-gray-900 mt-1">{item.temperature}</p>
        </div>
      </div>
    </div>
  )
}
