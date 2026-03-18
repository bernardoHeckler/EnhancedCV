'use client'

// ── CompatibilityTab ──────────────────────────────────────────────────────
// Tab "Compatibilidade com vaga": formulário de análise + histórico.
// Toda lógica de API vem via props (injetada pelo pai AnalysisContent).

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sparkles, Loader2, CheckCircle2, AlertCircle,
  TrendingUp, TrendingDown, Lightbulb, Target,
  FileText, ArrowRight, Clock, RotateCcw
} from 'lucide-react'
import { ScoreRing } from './ScoreRing'
import { BreakdownBars } from './BreakdownBars'
import { AnalysisCard } from './AnalysisCard'
import { useAnalysisApi } from '../hooks/useAnalysisApi'
import type { AnalysisResult, SavedAnalysis } from '../types'

export function CompatibilityTab() {
  const router = useRouter()
  const api = useAnalysisApi()

  const [jobDesc, setJobDesc] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [newResult, setNewResult] = useState<AnalysisResult | null>(null)
  const [history, setHistory] = useState<SavedAnalysis[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    api.fetchHistory()
      .then(setHistory)
      .catch(() => { })
      .finally(() => setLoadingHistory(false))
  }, [])

  async function handleAnalyze(forceNew = false) {
    if (!jobDesc.trim()) return
    setAnalyzing(true); setError(''); setNewResult(null)
    try {
      const result = await api.runCompatibility({
        job_description: jobDesc,
        job_title: jobTitle || undefined,
        company: company || undefined,
        force_new: forceNew,
      })
      setNewResult(result)
      if (!result.cached) {
        const updated = await api.fetchHistory()
        setHistory(updated)
      }
    } catch (e: any) {
      setError(e.message)
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.deleteAnalysis(id)
      setHistory(prev => prev.filter(a => a.id !== id))
      if (newResult?.analysis_id === id) setNewResult(null)
    } catch (e: any) {
      setError(e.message)
    }
  }

  // Fallbacks seguros para newResult
  const nrBreakdown = newResult?.breakdown ?? {}
  const nrPontos = newResult?.pontos_fortes ?? []
  const nrLacunas = newResult?.lacunas ?? []
  const nrRecomend = newResult?.recomendacoes ?? []
  const nrKwPresent = newResult?.palavras_chave_presentes ?? []
  const nrKwAusentes = newResult?.palavras_chave_ausentes ?? []

  return (
    <div className="space-y-5">
      {/* Cabeçalho da tab */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-xl font-semibold text-gray-900">Compatibilidade com vaga</h1>
          <p className="text-gray-500 text-sm mt-1">
            Veja seu nível de match com a vaga antes de se candidatar.
            As análises ficam salvas no seu histórico.
          </p>
        </div>
        <button
          onClick={() => setShowForm(f => !f)}
          className="btn-primary flex items-center justify-center gap-2 text-sm whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" /> Nova análise
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Formulário */}
      {showForm && (
        <div className="card space-y-4 border-blue-200 bg-blue-50/30">
          <h3 className="font-semibold text-gray-800 text-sm">Nova análise de compatibilidade</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Título da vaga</label>
              <input className="input-field" placeholder="Ex: Engenheiro de Dados"
                value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Empresa</label>
              <input className="input-field" placeholder="Ex: Nubank"
                value={company} onChange={e => setCompany(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">
              Descrição da vaga <span className="text-red-500">*</span>
            </label>
            <textarea className="input-field resize-none" rows={8}
              placeholder="Cole aqui a descrição completa da vaga..."
              value={jobDesc} onChange={e => setJobDesc(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancelar</button>
            <button
              onClick={() => handleAnalyze(false)}
              disabled={!jobDesc.trim() || analyzing}
              className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm"
            >
              {analyzing
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Analisando...</>
                : <><Sparkles className="w-4 h-4" /> Analisar</>
              }
            </button>
          </div>
        </div>
      )}

      {/* Resultado inline */}
      {newResult && (
        <div className="card border-blue-200 space-y-5">
          {/* Badge cache */}
          <div className="flex items-center gap-2">
            {newResult.cached
              ? <span className="text-xs bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> Análise já existente para esta vaga
              </span>
              : <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                ✓ Nova análise salva
              </span>
            }
            {newResult.cached && (
              <button onClick={() => handleAnalyze(true)} disabled={analyzing}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Forçar nova análise
              </button>
            )}
          </div>

          {/* Score + resumo */}
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <ScoreRing score={newResult.score} nivel={newResult.nivel} />
            <div className="flex-1 space-y-2">
              <p className="text-sm text-gray-700">{newResult.resumo}</p>
              <button
                onClick={() => router.push('/generate')}
                className="btn-primary text-xs flex items-center gap-1.5 px-3 py-1.5"
              >
                <FileText className="w-3.5 h-3.5" /> Gerar CV para esta vaga
              </button>
            </div>
          </div>

          {/* Breakdown */}
          {Object.keys(nrBreakdown).length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-500" /> Breakdown por dimensão
              </p>
              <BreakdownBars breakdown={nrBreakdown} />
            </div>
          )}

          {/* Pontos fortes + Lacunas */}
          {(nrPontos.length > 0 || nrLacunas.length > 0) && (
            <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
              {nrPontos.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-green-700 mb-1.5 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Pontos fortes
                  </p>
                  {nrPontos.map((p, i) => (
                    <p key={i} className="text-xs text-gray-600 flex items-start gap-1.5 mb-1">
                      <CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />{p}
                    </p>
                  ))}
                </div>
              )}
              {nrLacunas.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-red-600 mb-1.5 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" /> Lacunas
                  </p>
                  {nrLacunas.map((l, i) => (
                    <p key={i} className="text-xs text-gray-600 flex items-start gap-1.5 mb-1">
                      <AlertCircle className="w-3 h-3 text-red-400 mt-0.5 shrink-0" />{l}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Keywords */}
          {(nrKwAusentes.length > 0 || nrKwPresent.length > 0) && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold text-gray-600 mb-1.5">Keywords no seu perfil</p>
              <div className="flex flex-wrap gap-1.5">
                {nrKwAusentes.map((kw, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-red-50 text-red-600 border border-red-200 rounded-full">{kw}</span>
                ))}
                {nrKwPresent.map((kw, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-green-50 text-green-700 border border-green-200 rounded-full">✓ {kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Recomendações */}
          {nrRecomend.length > 0 && (
            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Recomendações
              </p>
              {nrRecomend.map((rec, i) => (
                <p key={i} className="text-xs text-gray-600 flex items-start gap-1.5 mb-1">
                  <ArrowRight className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />{rec}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Histórico */}
      <div>
        <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4" /> Análises salvas ({history.length})
        </h2>
        {loadingHistory ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-gray-400 text-sm">Nenhuma análise salva ainda.</p>
            <p className="text-gray-400 text-xs mt-1">Clique em "Nova análise" para começar.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map(a => (
              <AnalysisCard
                key={a.id} a={a}
                onDelete={handleDelete}
                onExpand={id => setExpandedId(expandedId === id ? null : id)}
                expanded={expandedId === a.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
