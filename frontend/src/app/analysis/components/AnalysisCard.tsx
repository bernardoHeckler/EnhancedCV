// ── AnalysisCard ──────────────────────────────────────────────────────────
// Card colapsável para exibir uma análise salva no histórico.
// Controle de expansão é gerenciado pelo pai (CompatibilityTab).

import {
  Clock, Trash2, ChevronDown, ChevronUp,
  Target, CheckCircle2, AlertCircle, ArrowRight
} from 'lucide-react'
import { scoreColor, type SavedAnalysis } from '../types'
import { BreakdownBars } from './BreakdownBars'

type Props = {
  a: SavedAnalysis
  onDelete: (id: string) => void
  onExpand: (id: string) => void
  expanded: boolean
}

export function AnalysisCard({ a, onDelete, onExpand, expanded }: Props) {
  const color = scoreColor(a.score)
  const r = a.result_json ?? {}
  const pontos = r.pontos_fortes ?? []
  const lacunas = r.lacunas ?? []
  const recomend = r.recomendacoes ?? []
  const kwAusentes = r.palavras_chave_ausentes ?? []
  const breakdown = r.breakdown ?? {}

  return (
    <div className="card p-0 overflow-hidden">
      {/* Header clicável */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => onExpand(a.id)}
      >
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border-2"
          style={{ borderColor: color, backgroundColor: `${color}12` }}
        >
          <span className="text-lg font-bold" style={{ color }}>{a.score}</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">
            {a.job_title || 'Vaga sem título'}{a.company ? ` — ${a.company}` : ''}
          </p>
          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3" />
            {new Date(a.created_at).toLocaleDateString('pt-BR', {
              day: '2-digit', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full border"
            style={{ color, borderColor: color, backgroundColor: `${color}12` }}
          >
            {a.nivel}
          </span>
          <button
            onClick={e => { e.stopPropagation(); onDelete(a.id) }}
            className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Deletar análise"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />
          }
        </div>
      </div>

      {/* Conteúdo expandido */}
      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-5 bg-gray-50/50">
          {r.resumo && <p className="text-sm text-gray-600">{r.resumo}</p>}

          {Object.keys(breakdown).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-500" /> Breakdown por dimensão
              </p>
              <BreakdownBars breakdown={breakdown} />
            </div>
          )}

          {(pontos.length > 0 || lacunas.length > 0) && (
            <div className="grid grid-cols-2 gap-3">
              {pontos.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-green-700 mb-1.5">✓ Pontos fortes</p>
                  <ul className="space-y-1">
                    {pontos.map((p, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />{p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {lacunas.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-red-600 mb-1.5">✗ Lacunas</p>
                  <ul className="space-y-1">
                    {lacunas.map((l, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <AlertCircle className="w-3 h-3 text-red-400 mt-0.5 shrink-0" />{l}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {kwAusentes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1.5">Keywords ausentes</p>
              <div className="flex flex-wrap gap-1.5">
                {kwAusentes.map((kw, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-red-50 text-red-600 border border-red-200 rounded-full">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {recomend.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5">Recomendações</p>
              <ul className="space-y-1">
                {recomend.map((rec, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <ArrowRight className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />{rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
