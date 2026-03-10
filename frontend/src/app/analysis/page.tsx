'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import {
  ChevronLeft, Sparkles, Loader2, AlertCircle, CheckCircle2,
  TrendingUp, TrendingDown, Lightbulb, Target, FileText,
  RefreshCw, ArrowRight, User, Tags, Clock, Trash2,
  RotateCcw, ChevronDown, ChevronUp, History
} from 'lucide-react'

// ── Types ─────────────────────────────────────────────────────────────────
type BreakdownItem = {
  score: number
  label: string
  descricao?: string
  peso?: number
}

type AnalysisResult = {
  score: number
  nivel: string
  resumo: string
  breakdown?: Record<string, BreakdownItem>
  pontos_fortes?: string[]
  lacunas?: string[]
  recomendacoes?: string[]
  palavras_chave_presentes?: string[]
  palavras_chave_ausentes?: string[]
  cached?: boolean
  cached_at?: string
  analysis_id?: string
}

type SavedAnalysis = {
  id: string
  job_title: string
  company: string
  score: number
  nivel: string
  created_at: string
  result_json: AnalysisResult
}

type SuggestionsResult = {
  resumo_geral: string
  score_completude: number
  urgente?: string[]
  por_secao?: Record<string, { status: string; sugestoes: string[] }>
  tecnologias_para_adicionar?: string[]
  proximos_passos?: string[]
  cached?: boolean
  generated_at?: string
}

const STATUS_COLORS: Record<string, string> = {
  ok: 'text-green-700 bg-green-50 border-green-200',
  'atenção': 'text-yellow-700 bg-yellow-50 border-yellow-200',
  crítico: 'text-red-700 bg-red-50 border-red-200',
}
const SECTION_LABELS: Record<string, string> = {
  skills: 'Competências',
  experiencias: 'Experiências',
  projetos: 'Projetos',
  educacao: 'Educação',
  certificacoes: 'Certificações',
}

// Ordem canônica das dimensões do breakdown
const BREAKDOWN_ORDER = ['skills_tecnicas', 'experiencia', 'senioridade', 'keywords_ats']

function scoreColor(s: number) {
  return s >= 86 ? '#16a34a' : s >= 66 ? '#2563eb' : s >= 41 ? '#d97706' : '#dc2626'
}

// ── ScoreRing ─────────────────────────────────────────────────────────────
function ScoreRing({ score, nivel }: { score: number; nivel: string }) {
  const color = scoreColor(score)
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-32 h-32">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs text-gray-400">/ 100</span>
        </div>
      </div>
      <span className="text-xs font-semibold px-3 py-1 rounded-full border"
        style={{ color, borderColor: color, backgroundColor: `${color}18` }}>{nivel}</span>
    </div>
  )
}

// ── BreakdownBars ────────────────────────────────────────────────────────
function BreakdownBars({ breakdown }: { breakdown: Record<string, BreakdownItem> }) {
  // Ordena pelas dimensões canônicas + quaisquer extras no final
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

// ── AnalysisCard ──────────────────────────────────────────────────────────
function AnalysisCard({ a, onDelete, onExpand, expanded }: {
  a: SavedAnalysis
  onDelete: (id: string) => void
  onExpand: (id: string) => void
  expanded: boolean
}) {
  const color = scoreColor(a.score)
  const r = a.result_json ?? {}
  const pontos = r.pontos_fortes ?? []
  const lacunas = r.lacunas ?? []
  const recomend = r.recomendacoes ?? []
  const kwAusentes = r.palavras_chave_ausentes ?? []
  const breakdown = r.breakdown ?? {}

  return (
    <div className="card p-0 overflow-hidden">
      <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => onExpand(a.id)}>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border-2"
          style={{ borderColor: color, backgroundColor: `${color}12` }}>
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
              hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium px-2 py-0.5 rounded-full border"
            style={{ color, borderColor: color, backgroundColor: `${color}12` }}>{a.nivel}</span>
          <button onClick={e => { e.stopPropagation(); onDelete(a.id) }}
            className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Deletar análise">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 p-4 space-y-5 bg-gray-50/50">
          {r.resumo && <p className="text-sm text-gray-600">{r.resumo}</p>}

          {/* Breakdown detalhado */}
          {Object.keys(breakdown).length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-500" /> Breakdown por dimensão
              </p>
              <BreakdownBars breakdown={breakdown} />
            </div>
          )}

          {/* Pontos fortes + Lacunas */}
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

          {/* Keywords ausentes */}
          {kwAusentes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-1.5">Keywords ausentes</p>
              <div className="flex flex-wrap gap-1.5">
                {kwAusentes.map((kw, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-red-50 text-red-600 border border-red-200 rounded-full">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Recomendações */}
          {recomend.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1.5">Recomendações</p>
              <ul className="space-y-1">
                {recomend.map((r, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <ArrowRight className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />{r}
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

// ── AnalysisContent ───────────────────────────────────────────────────────
function AnalysisContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initTab = searchParams.get('tab') === 'suggestions' ? 'suggestions' : 'compatibility'

  const [tab, setTab] = useState<'compatibility' | 'suggestions'>(initTab)
  const [error, setError] = useState('')

  const [jobDesc, setJobDesc] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [newResult, setNewResult] = useState<AnalysisResult | null>(null)
  const [history, setHistory] = useState<SavedAnalysis[]>([])
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  const [suggestions, setSuggestions] = useState<SuggestionsResult | null>(null)
  const [loadingSuggestions, setLoadingSuggestions] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    return session.access_token
  }

  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility/history`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) setHistory(await res.json())
      } catch { } finally { setLoadingHistory(false) }
    }
    load()
  }, [])

  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/suggestions`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) {
          const data = await res.json()
          if (!data.empty) setSuggestions(data)
        }
      } catch { } finally { setLoadingSuggestions(false) }
    }
    load()
  }, [])

  async function handleAnalyze(forceNew = false) {
    if (!jobDesc.trim()) return
    setAnalyzing(true); setError(''); setNewResult(null)
    try {
      const token = await getToken()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          job_description: jobDesc, job_title: jobTitle || undefined,
          company: company || undefined, use_profile: true, force_new: forceNew,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro na análise.')
      setNewResult(data)
      if (!data.cached) {
        const hRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility/history`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (hRes.ok) setHistory(await hRes.json())
      }
    } catch (e: any) { setError(e.message) }
    finally { setAnalyzing(false) }
  }

  async function handleDelete(id: string) {
    try {
      const token = await getToken()
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      setHistory(prev => prev.filter(a => a.id !== id))
      if (newResult?.analysis_id === id) setNewResult(null)
    } catch (e: any) { setError(e.message) }
  }

  async function handleRefreshSuggestions() {
    setRefreshing(true); setError('')
    try {
      const token = await getToken()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/suggestions/refresh`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro ao gerar sugestões.')
      setSuggestions(data)
    } catch (e: any) { setError(e.message) }
    finally { setRefreshing(false) }
  }

  // Fallbacks seguros para newResult
  const nrBreakdown = newResult?.breakdown ?? {}
  const nrPontos = newResult?.pontos_fortes ?? []
  const nrLacunas = newResult?.lacunas ?? []
  const nrRecomend = newResult?.recomendacoes ?? []
  const nrKwPresent = newResult?.palavras_chave_presentes ?? []
  const nrKwAusentes = newResult?.palavras_chave_ausentes ?? []

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg">EnhancedCV</span>
            <span className="text-white mx-1">·</span>
            <span className="text-sm text-white">Análise IA</span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
              <ChevronLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 px-2 sm:px-6">

        <div className="flex sm:max-w-3xl sm:mx-auto">

          {[
            { id: 'compatibility', label: 'Compatibilidade com vaga', icon: Sparkles },
            { id: 'suggestions', label: 'Melhorar meu perfil', icon: Lightbulb },
          ].map(t => {

            const active = tab === t.id
            const Icon = t.icon

            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as any)}
                className={`
          w-full
          items-center
          justify-center
          flex items-center gap-2
          px-4 py-3
          text-sm font-medium
          whitespace-nowrap
          border-b-2
          transition-all
          
          ${active
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"}
          `}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            )
          })}

        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* ══ COMPATIBILIDADE ══ */}
        {tab === 'compatibility' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

              <div className="max-w-xl">
                <h1 className="text-xl font-semibold text-gray-900">
                  Compatibilidade com vaga
                </h1>

                <p className="text-gray-500 text-sm mt-1">
                  Veja seu nível de match com a vaga antes de se candidatar.
                  As análises ficam salvas no seu histórico.
                </p>
              </div>

              <button
                onClick={() => setShowForm(f => !f)}
                className="btn-primary flex items-center justify-center gap-2 text-sm whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Nova análise
              </button>

            </div>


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
                  <button onClick={() => handleAnalyze(false)} disabled={!jobDesc.trim() || analyzing}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 text-sm">
                    {analyzing
                      ? <><Loader2 className="w-4 h-4 animate-spin" /> Analisando...</>
                      : <><Sparkles className="w-4 h-4" /> Analisar</>}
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
                    <button onClick={() => router.push('/generate')}
                      className="btn-primary text-xs flex items-center gap-1.5 px-3 py-1.5">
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
                    {nrRecomend.map((r, i) => (
                      <p key={i} className="text-xs text-gray-600 flex items-start gap-1.5 mb-1">
                        <ArrowRight className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />{r}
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
                    <AnalysisCard key={a.id} a={a}
                      onDelete={handleDelete}
                      onExpand={id => setExpandedId(expandedId === id ? null : id)}
                      expanded={expandedId === a.id} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ══ SUGESTÕES ══ */}
        {tab === 'suggestions' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Melhorar meu perfil</h1>
                <p className="text-gray-500 text-sm mt-0.5">
                  A IA analisa seu perfil e suas candidaturas para mostrar como aumentar suas chances nas próximas vagas.
                </p>
              </div>
              <button onClick={handleRefreshSuggestions} disabled={refreshing}
                className="btn-primary flex items-center justify-center gap-2 text-sm whitespace-nowrap">
                {refreshing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {suggestions ? 'Atualizar' : 'Gerar análise'}
              </button>
            </div>

            {loadingSuggestions && (
              <div className="flex justify-center py-16">
                <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              </div>
            )}

            {!loadingSuggestions && !suggestions && !refreshing && (
              <div className="card text-center py-12">
                <Lightbulb className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">Nenhuma análise gerada ainda</p>
                <p className="text-gray-400 text-sm mt-1 mb-4">Clique em "Gerar análise" para a IA avaliar seu perfil.</p>
                <button onClick={handleRefreshSuggestions} className="btn-primary flex items-center gap-2 mx-auto">
                  <Sparkles className="w-4 h-4" /> Gerar análise agora
                </button>
              </div>
            )}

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

            {suggestions && !refreshing && (
              <div className="space-y-4">
                {suggestions.cached && suggestions.generated_at && (
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    Última análise salva no dia: {new Date(suggestions.generated_at).toLocaleDateString('pt-BR', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'

                    })}
                    {/* <span className="ml-1 text-blue-500 cursor-pointer hover:underline"
                      onClick={handleRefreshSuggestions}>Atualizar</span> */}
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
                        strokeLinecap="round" />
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

                {/* Tecnologias */}
                {(suggestions.tecnologias_para_adicionar ?? []).length > 0 && (
                  <div className="card">
                    <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-2">
                      <Tags className="w-4 h-4" /> Tecnologias para adicionar
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.tecnologias_para_adicionar!.map((t, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">+ {t}</span>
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
                        <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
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
                      <button onClick={() => window.open('/pro-profile', '_blank')}
                        className="btn-primary text-xs flex items-center gap-1.5 px-3 py-1.5">
                        <User className="w-3.5 h-3.5" /> Abrir perfil em nova aba
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    }>
      <AnalysisContent />
    </Suspense>
  )
}
