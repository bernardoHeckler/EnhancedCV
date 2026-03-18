// ── BreakdownBars ─────────────────────────────────────────────────────────
// Exibe barras de progresso para cada dimensão do breakdown de compatibilidade.
// Respeita a ordem canônica de BREAKDOWN_ORDER e empurra extras para o final.

import { scoreColor, BREAKDOWN_ORDER, type BreakdownItem } from '../types'

type Props = {
  breakdown: Record<string, BreakdownItem>
}

export function BreakdownBars({ breakdown }: Props) {
  const keys = [
    ...BREAKDOWN_ORDER.filter(k => k in breakdown),
    ...Object.keys(breakdown).filter(k => !BREAKDOWN_ORDER.includes(k)),
  ]

  if (keys.length === 0) return null

  return (
    <div className="space-y-2.5">
      {keys.map(key => {
        const dim = breakdown[key]
        const s = Math.min(100, Math.max(0, dim.score ?? 0))
        const color = scoreColor(s)

        return (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-700">{dim.label || key}</span>
                {dim.peso != null && (
                  <span className="text-xs text-gray-400">peso {dim.peso}%</span>
                )}
              </div>
              <span className="text-xs font-bold" style={{ color }}>{s}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${s}%`, backgroundColor: color }}
              />
            </div>
            {dim.descricao && (
              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{dim.descricao}</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
