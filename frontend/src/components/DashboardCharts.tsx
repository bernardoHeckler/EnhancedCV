'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts'
import { TrendingUp, BarChart2, Loader2, ArrowRight } from 'lucide-react'

// ── Tipos ──────────────────────────────────────────────────────────

type Platform = { platform: string; count: number }
type KanbanItem = { status: string; label: string; count: number }
type ScoreItem  = { date: string; score: number; label: string }
type Conversion = { from: string; to: string; rate: number; numerator: number; denominator: number }
type Totals     = { total_applications: number; total_cvs: number; avg_score: number }

type ChartData = {
  cvs_by_platform:  Platform[]
  kanban_funnel:    KanbanItem[]
  score_evolution:  ScoreItem[]
  conversion_rates: Conversion[]
  totals:           Totals
}

// ── Paleta de cores ────────────────────────────────────────────────

const PLATFORM_COLORS: Record<string, string> = {
  'Gupy':          '#3b82f6',
  'LinkedIn':      '#0077B5',
  'Indeed':        '#003a9b',
  'Catho':         '#e85d1e',
  'Infojobs':      '#16a34a',
  'Não informada': '#94a3b8',
}
const DEFAULT_COLOR = '#6366f1'

const KANBAN_COLORS: Record<string, string> = {
  applied:   '#3b82f6',
  interview: '#f59e0b',
  offer:     '#10b981',
  rejected:  '#ef4444',
}

// ── Tooltip customizado para o gráfico de score ────────────────────

function ScoreTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs max-w-[180px]">
      <p className="font-bold text-gray-900 text-sm">{d.score} pts</p>
      <p className="text-gray-500 mt-0.5 leading-relaxed">{d.label}</p>
      <p className="text-gray-400 mt-1">{d.date}</p>
    </div>
  )
}

// ── Tooltip para plataformas ───────────────────────────────────────

function PlatformTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-bold text-gray-900">{payload[0].payload.platform}</p>
      <p className="text-gray-500">{payload[0].value} CVs gerados</p>
    </div>
  )
}

// ── Score dot colorido ─────────────────────────────────────────────

function ScoreDot(props: any) {
  const { cx, cy, payload } = props
  const color = payload.score >= 70 ? '#16a34a' : payload.score >= 40 ? '#f59e0b' : '#ef4444'
  return <circle cx={cx} cy={cy} r={5} fill={color} stroke="white" strokeWidth={2} />
}

// ── Componente principal ───────────────────────────────────────────

export default function DashboardCharts() {
  const [data,    setData]    = useState<ChartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  useEffect(() => {
    async function load() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) return
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/analysis/dashboard-charts`,
          { headers: { Authorization: `Bearer ${session.access_token}` } }
        )
        if (!res.ok) throw new Error('Falha ao carregar gráficos')
        setData(await res.json())
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Sem dados ainda ──────────────────────────────────────────────
  const hasData = data && (
    data.cvs_by_platform.length > 0 ||
    data.score_evolution.length > 0 ||
    data.totals.total_applications > 0
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    )
  }

  if (error) return null  // falha silenciosa no dashboard

  if (!hasData) {
    return (
      <div className="card text-center py-10">
        <BarChart2 className="w-10 h-10 text-gray-200 mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-500">Gráficos disponíveis após suas primeiras candidaturas</p>
        <p className="text-xs text-gray-400 mt-1">Gere CVs e adicione candidaturas no kanban para ver os dados aqui</p>
      </div>
    )
  }

  const { cvs_by_platform, kanban_funnel, score_evolution, conversion_rates, totals } = data!
  const maxKanban = Math.max(...kanban_funnel.map(k => k.count), 1)

  return (
    <div className="space-y-4">
      {/* ── Linha 3: Taxa de conversão ── */}
      {conversion_rates.length > 0 && (
        <div className="card">
          <div className="mb-4">
            <p className="font-semibold text-gray-900 text-sm">Taxa de Conversão</p>
            <p className="text-xs text-gray-400 mt-0.5">Do primeiro contato até a oferta</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {conversion_rates.map((c, i) => {
              const good = c.rate >= 30
              const mid  = c.rate >= 10
              const color = good ? 'text-green-600' : mid ? 'text-yellow-600' : 'text-red-500'
              const bg    = good ? 'bg-green-50 border-green-200' : mid ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'
              return (
                <div key={i} className={`flex items-center gap-2 px-4 py-3 border rounded-xl ${bg} flex-1 min-w-[140px]`}>
                  <div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <span>{c.from}</span>
                      <ArrowRight className="w-3 h-3" />
                      <span>{c.to}</span>
                    </div>
                    <div className={`text-2xl font-bold mt-0.5 ${color}`}>{c.rate}%</div>
                    <div className="text-xs text-gray-400">{c.numerator} de {c.denominator}</div>
                  </div>
                  <TrendingUp className={`w-8 h-8 ml-auto opacity-20 ${color}`} />
                </div>
              )
            })}

            {/* Score médio */}
            {totals.avg_score > 0 && (
              <div className={`flex items-center gap-2 px-4 py-3 border rounded-xl flex-1 min-w-[140px]
                ${totals.avg_score >= 70 ? 'bg-green-50 border-green-200' :
                  totals.avg_score >= 40 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'}`}>
                <div>
                  <div className="text-xs text-gray-500">Score médio</div>
                  <div className={`text-2xl font-bold mt-0.5
                    ${totals.avg_score >= 70 ? 'text-green-600' :
                      totals.avg_score >= 40 ? 'text-yellow-600' : 'text-red-500'}`}>
                    {totals.avg_score}
                  </div>
                  <div className="text-xs text-gray-400">de compatibilidade</div>
                </div>
                <BarChart2 className="w-8 h-8 ml-auto opacity-20 text-gray-400" />
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* ── Linha 1: Score Evolution (full width) ── */}
      {score_evolution.length >= 2 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-gray-900 text-sm">Evolução do Score de Compatibilidade</p>
              <p className="text-xs text-gray-400 mt-0.5">Últimas {score_evolution.length} análises</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" /> ≥70
              <span className="w-2 h-2 rounded-full bg-yellow-500 inline-block ml-1" /> 40-69
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block ml-1" /> &lt;40
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={score_evolution} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<ScoreTooltip />} />
              <Line
                type="monotone" dataKey="score" stroke="#3b82f6"
                strokeWidth={2.5} dot={<ScoreDot />} activeDot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Linha 2: Plataformas + Funil ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* CVs por Plataforma */}
        {cvs_by_platform.length > 0 && (
          <div className="card">
            <div className="mb-4">
              <p className="font-semibold text-gray-900 text-sm">CVs por Plataforma</p>
              <p className="text-xs text-gray-400 mt-0.5">{totals.total_cvs} CVs gerados no total</p>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={cvs_by_platform} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="platform" tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false} tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  axisLine={false} tickLine={false} allowDecimals={false}
                />
                <Tooltip content={<PlatformTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {cvs_by_platform.map((entry) => (
                    <Cell
                      key={entry.platform}
                      fill={PLATFORM_COLORS[entry.platform] || DEFAULT_COLOR}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Funil do Kanban */}
        {totals.total_applications > 0 && (
          <div className="card">
            <div className="mb-4">
              <p className="font-semibold text-gray-900 text-sm">Funil de Candidaturas</p>
              <p className="text-xs text-gray-400 mt-0.5">{totals.total_applications} candidaturas no total</p>
            </div>
            <div className="space-y-2.5">
              {kanban_funnel.map((item) => {
                const pct = maxKanban > 0 ? (item.count / maxKanban) * 100 : 0
                const color = KANBAN_COLORS[item.status] || '#6366f1'
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700">{item.label}</span>
                      <span className="text-xs font-bold" style={{ color }}>{item.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
