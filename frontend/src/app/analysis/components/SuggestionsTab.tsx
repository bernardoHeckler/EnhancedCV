'use client'

// ── SuggestionsTab ────────────────────────────────────────────────────────
// Tab "Melhorar meu perfil": exibe sugestões da IA sobre o perfil do usuário.
// Carrega na montagem e permite refresh manual.

import { useState, useEffect } from 'react'
import {
  RefreshCw, Loader2, AlertCircle, Lightbulb,
  Sparkles, Clock, Tags, Target, User, ArrowRight
} from 'lucide-react'
import { useAnalysisApi } from '../hooks/useAnalysisApi'
import { STATUS_COLORS, SECTION_LABELS, type SuggestionsResult } from '../types'

export function SuggestionsTab() {
  const api = useAnalysisApi()

  const [suggestions, setSuggestions] = useState<SuggestionsResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.fetchSuggestions()
      .then(data => { if (data) setSuggestions(data) })
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  async function handleRefresh() {
    setRefreshing(true); setError('')
    try {
      const data = await api.refreshSuggestions()
      setSuggestions(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Melhorar meu perfil</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            A IA analisa seu perfil e suas candidaturas para mostrar como aumentar suas chances nas próximas vagas.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn-primary flex items-center justify-center gap-2 text-sm whitespace-nowrap"
        >
          {refreshing
            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
            : <RefreshCw className="w-3.5 h-3.5" />
          }
          {suggestions ? 'Atualizar' : 'Gerar análise'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Loading inicial */}
      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && !suggestions && !refreshing && (
        <div className="card text-center py-12">
          <Lightbulb className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-medium">Nenhuma análise gerada ainda</p>
          <p className="text-gray-400 text-sm mt-1 mb-4">Clique em "Gerar análise" para a IA avaliar seu perfil.</p>
          <button onClick={handleRefresh} className="btn-primary flex items-center gap-2 mx-auto">
            <Sparkles className="w-4 h-4" /> Gerar análise agora
          </button>
        </div>
      )}

      {/* Loading de refresh */}
      {refreshing && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="relative">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-blue-600" />
            </div>
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
              <Loader2 className="w-3 h-3 text-white animate-spin" />
            </div>
          </div>
          <p className="text-gray-500 text-sm">Analisando perfil e vagas recentes...</p>
        </div>
      )}

      {/* Conteúdo das sugestões */}
      {suggestions && !refreshing && (
        <div className="space-y-4">
          {/* Timestamp do cache */}
          {suggestions.cached && suggestions.generated_at && (
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              Última análise salva no dia:{' '}
              {new Date(suggestions.generated_at).toLocaleDateString('pt-BR', {
                day: '2-digit', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })}
            </div>
          )}

          {/* Score de completude */}
          <div className="card flex items-center gap-4">
            <div className="relative w-14 h-14 shrink-0">
              <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                <circle cx="28" cy="28" r="22" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                <circle cx="28" cy="28" r="22" fill="none"
                  stroke={suggestions.score_completude >= 70 ? '#16a34a' : suggestions.score_completude >= 40 ? '#d97706' : '#dc2626'}
                  strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 22}
                  strokeDashoffset={2 * Math.PI * 22 * (1 - suggestions.score_completude / 100)}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-gray-700">{suggestions.score_completude}%</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">Completude do perfil</p>
              <p className="text-xs text-gray-500 mt-0.5">{suggestions.resumo_geral}</p>
            </div>
          </div>

          {/* Melhorias urgentes */}
          {(suggestions.urgente ?? []).length > 0 && (
            <div className="card border-red-200 bg-red-50">
              <h3 className="text-sm font-semibold text-red-700 flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4" /> Melhorias urgentes
              </h3>
              <ul className="space-y-1.5">
                {suggestions.urgente!.map((u, i) => (
                  <li key={i} className="text-xs text-red-800 flex items-start gap-2">
                    <span className="shrink-0">•</span>{u}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Por seção */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-700">Análise por seção</h3>
            {Object.entries(suggestions.por_secao ?? {}).map(([key, sec]) => (
              <div key={key} className="card">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-800 text-sm">{SECTION_LABELS[key] || key}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${STATUS_COLORS[sec.status] || 'text-gray-600 bg-gray-50 border-gray-200'}`}>
                    {sec.status}
                  </span>
                </div>
                <ul className="space-y-1">
                  {(sec.sugestoes ?? []).map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                      <ArrowRight className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />{s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Tecnologias sugeridas */}
          {(suggestions.tecnologias_para_adicionar ?? []).length > 0 && (
            <div className="card">
              <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                <Tags className="w-4 h-4" /> Tecnologias para adicionar
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.tecnologias_para_adicionar!.map((t, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    + {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Próximos passos */}
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-blue-600" /> Próximos passos
            </h3>
            <ol className="space-y-2">
              {(suggestions.proximos_passos ?? []).map((p, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {p}
                </li>
              ))}
            </ol>
          </div>

          {/* CTA perfil */}
          <div className="card border-blue-200 bg-blue-50 flex items-start gap-4">
            <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-blue-800">Pronto para atualizar?</p>
              <p className="text-xs text-blue-700 mt-0.5">
                Abra o Perfil Profissional em outra aba para consultar as sugestões enquanto edita.
              </p>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => window.open('/pro-profile', '_blank')}
                  className="btn-primary text-xs flex items-center gap-1.5 px-3 py-1.5"
                >
                  <User className="w-3.5 h-3.5" /> Abrir perfil em nova aba
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
