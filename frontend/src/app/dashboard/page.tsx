'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { fetchWithCache } from '@/lib/useCache'
import {
  FileText, Sparkles, User, History, LogOut, LayoutGrid,
  TrendingUp, Lightbulb, BarChart2, Clock, ChevronRight,
  PlusCircle, BriefcaseBusiness, LayoutGridIcon, Cpu
} from 'lucide-react'
import DashboardCharts from '@/components/DashboardCharts'

type Stats = {
  total_cvs_generated: number
  platform_breakdown: Record<string, number>
  profile_complete: boolean
  profile_sections_filled: number
  profile_sections_total: number
  recent_cvs: any[]
  last_compatibility: { score: number; nivel: string; job_title: string; created_at: string } | null
}

const PLATFORM_COLORS: Record<string, string> = {
  Gupy:            'bg-orange-100 text-orange-700',
  LinkedIn:        'bg-blue-100 text-blue-700',
  Indeed:          'bg-purple-100 text-purple-700',
  Catho:           'bg-green-100 text-green-700',
  Infojobs:        'bg-yellow-100 text-yellow-700',
  'Não informada': 'bg-gray-100 text-gray-600',
}

// ── Skeletons ─────────────────────────────────────────────────────────────

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card animate-pulse">
          <div className="h-8 w-14 mx-auto mb-2 rounded-lg bg-gray-200" />
          <div className="h-3 w-20 mx-auto rounded bg-gray-100" />
        </div>
      ))}
    </div>
  )
}

function ChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="card">
          <div className="h-3 w-32 bg-gray-200 rounded mb-4" />
          <div className="space-y-2">
            {[...Array(3)].map((_, j) => (
              <div key={j} className="flex items-center gap-2">
                <div className="h-3 rounded bg-gray-200" style={{ width: `${60 + j * 15}%` }} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function RecentsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 animate-pulse">
      {[...Array(2)].map((_, i) => (
        <div key={i} className="card space-y-3">
          <div className="h-3 w-24 bg-gray-200 rounded" />
          {[...Array(3)].map((_, j) => (
            <div key={j} className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-200 rounded-md shrink-0" />
              <div className="flex-1 space-y-1">
                <div className="h-2.5 bg-gray-200 rounded w-3/4" />
                <div className="h-2 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const router = useRouter()
  const [userName,        setUserName]        = useState('')
  const [avatarUrl,       setAvatarUrl]       = useState('')
  const [stats,           setStats]           = useState<Stats | null>(null)
  const [loadingStats,    setLoadingStats]    = useState(true)
  const [missingSections, setMissingSections] = useState<any[]>([])

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/'); return }

      // Perfil — cache 5 min
      const { data: profileData } = await fetchWithCache(
        `profile:${session.user.id}`,
        async () => {
          const { data } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', session.user.id)
            .single()
          return data
        },
        300_000
      )
      if (profileData?.full_name) setUserName(profileData.full_name.split(' ')[0])
      if (profileData?.avatar_url) setAvatarUrl(profileData.avatar_url)

      // Stats — cache 60s
      try {
        const { data: statsData, fromCache } = await fetchWithCache(
          `dashboard-stats:${session.user.id}`,
          async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/dashboard-stats`, {
              headers: { Authorization: `Bearer ${session.access_token}` },
            })
            if (!res.ok) throw new Error('Erro ao buscar stats')
            return res.json()
          },
          60_000
        )
        setStats(statsData)
        if (fromCache) setLoadingStats(false)
      } catch {}

      // Seções faltantes — cache 5 min
      try {
        const { data: missingSectionsData } = await fetchWithCache(
          `missing-sections:${session.user.id}`,
          async () => {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/analysis/profile-missing-sections`, {
              headers: { Authorization: `Bearer ${session.access_token}` },
            })
            if (!res.ok) throw new Error()
            return res.json()
          },
          300_000
        )
        if (missingSectionsData?.data?.missing_sections) {
          setMissingSections(missingSectionsData.data.missing_sections)
        }
      } catch {}

      finally { setLoadingStats(false) }
    }
    load()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const profilePct = stats
    ? Math.round((stats.profile_sections_filled / stats.profile_sections_total) * 100)
    : 0

  const scoreColor = (s: number) =>
    s >= 66 ? 'text-green-600' : s >= 41 ? 'text-yellow-600' : 'text-red-500'

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-3 sm:py-4 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">

          <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {[
              { href: '/history',  Icon: History,         label: 'Histórico' },
              { href: '/kanban',   Icon: LayoutGrid,      label: 'Candidaturas' },
              { href: '/analysis', Icon: Sparkles,        label: 'Análise IA' },
              { href: '/profile',  Icon: User,            label: 'Perfil' },
              { href: '/settings', Icon: Cpu,             label: 'Modelos' },
            ].map(({ href, Icon, label }) => (
              <Link key={href} href={href} title={label}
                className="flex items-center gap-1.5 px-2 sm:px-3 py-2 text-xs sm:text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline whitespace-nowrap">{label}</span>
              </Link>
            ))}
            <div className="w-px h-6 bg-blue-500/30 mx-1 sm:mx-2" />
            <button onClick={handleLogout} title="Sair"
              className="p-2 text-blue-100 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      {/* ── Conteúdo ───────────────────────────────── */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">

        {/* Saudação */}
        <div className="flex items-center gap-3 sm:gap-4">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar"
              className="w-100 h-20 sm:w-20 sm:h-20 rounded-2xl object-cover border border-gray-200 shrink-0" />
          ) : (
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm sm:text-lg">
                {userName ? userName[0].toUpperCase() : '?'}
              </span>
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
              {userName ? `Olá, ${userName} 👋` : 'Olá 👋'}
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Aqui está um resumo da sua atividade.</p>
          </div>
        </div>

        {/* Stats */}
        {loadingStats ? <StatsSkeleton /> : stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {[
              { val: stats.total_cvs_generated,                     label: 'CVs gerados',     cls: 'text-blue-600' },
              { val: Object.keys(stats.platform_breakdown).length,  label: 'Plataformas',     cls: 'text-purple-600' },
              { val: `${profilePct}%`,                              label: 'Perfil completo', cls: profilePct >= 70 ? 'text-green-600' : profilePct >= 40 ? 'text-yellow-600' : 'text-red-500' },
              {
                val: stats.last_compatibility?.score ?? '—',
                label: 'Último match',
                cls: stats.last_compatibility ? scoreColor(stats.last_compatibility.score) : 'text-gray-400',
              },
            ].map((s, i) => (
              <div key={i} className={`card text-center animate-slide-up stagger-${i + 1}`}>
                <p className={`text-2xl sm:text-3xl font-bold ${s.cls}`}>{s.val}</p>
                <p className="text-xs text-gray-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* CTAs principais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { href: '/generate',    bg: 'bg-blue-600 group-hover:bg-blue-700',   border: 'hover:border-blue-300',   Icon: PlusCircle,      title: 'Gerar novo CV',        desc: 'Otimizado para a vaga',   chevron: 'group-hover:text-blue-400' },
            { href: '/pro-profile', bg: 'bg-purple-600 group-hover:bg-purple-700', border: 'hover:border-purple-300', Icon: BriefcaseBusiness, title: 'Perfil Profissional', desc: stats && !stats.profile_complete ? `${stats.profile_sections_filled}/${stats.profile_sections_total} seções preenchidas` : 'Experiências, skills e mais.', chevron: 'group-hover:text-purple-400' },
            { href: '/kanban',      bg: 'bg-green-600 group-hover:bg-green-700',  border: 'hover:border-green-300',  Icon: LayoutGridIcon,  title: 'Ver candidaturas',     desc: 'Acompanhar o funil',      chevron: 'group-hover:text-green-400' },
          ].map(({ href, bg, border, Icon, title, desc, chevron }) => (
            <Link key={href} href={href}
              className={`card flex items-center gap-3 ${border} hover:shadow-md transition-all group animate-fade-in`}>
              <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0 transition-colors`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900">{title}</p>
                <p className="text-xs text-gray-400 line-clamp-1">{desc}</p>
              </div>
              <ChevronRight className={`w-4 h-4 text-gray-300 ${chevron} transition-colors shrink-0`} />
            </Link>
          ))}
        </div>

        {/* Features de IA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {[
            { href: '/analysis',             Icon: Sparkles,  iconBg: 'bg-green-50',  iconCl: 'text-green-600',  title: 'Análise de compatibilidade', desc: 'Veja seu % de match com a vaga antes de gerar o CV.' },
            { href: '/analysis?tab=suggestions', Icon: Lightbulb, iconBg: 'bg-yellow-50', iconCl: 'text-yellow-600', title: 'Melhorar meu perfil',         desc: 'IA aponta o que está fraco e o que adicionar.' },
          ].map(({ href, Icon, iconBg, iconCl, title, desc }) => (
            <Link key={href} href={href}
              className="card flex items-start gap-4 hover:border-blue-300 hover:shadow-md transition-all group cursor-pointer">
              <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                <Icon className={`w-5 h-5 ${iconCl}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 mt-0.5 shrink-0 transition-colors" />
            </Link>
          ))}
        </div>

        {/* Gráficos */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-700">Performance</h2>
          </div>
          <DashboardCharts />
        </div>

        {/* Perfil incompleto */}
        {stats && !stats.profile_complete && missingSections.length > 0 && (
          <div className="card border-yellow-200 bg-yellow-50 flex flex-col sm:flex-row items-start gap-4">
            <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-yellow-800 text-sm">Complete seu perfil</h3>
              <p className="text-xs text-yellow-700 mt-1 mb-2">
                {stats.profile_sections_filled}/{stats.profile_sections_total} seções preenchidas.
              </p>
              <div className="space-y-1">
                <p className="text-xs font-medium text-yellow-800">Falta completar:</p>
                {missingSections.map((section) => (
                  <div key={section.section} className="text-xs text-yellow-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0" />
                    {section.label}
                  </div>
                ))}
              </div>
              <p className="text-xs text-yellow-700 mt-2">Um perfil completo melhora a qualidade dos CVs gerados.</p>
            </div>
            <Link href="/pro-profile" className="btn-primary text-xs px-3 py-1.5 shrink-0 whitespace-nowrap">
              Completar
            </Link>
          </div>
        )}

        {/* Plataformas + recentes */}
        {loadingStats ? <RecentsSkeleton /> : stats && stats.total_cvs_generated > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

            {Object.keys(stats.platform_breakdown).length > 0 && (
              <div className="card">
                <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2 mb-3">
                  <BarChart2 className="w-4 h-4 shrink-0" /> CVs por plataforma
                </h3>
                <div className="space-y-2">
                  {Object.entries(stats.platform_breakdown)
                    .sort((a, b) => b[1] - a[1])
                    .map(([plat, count]) => (
                      <div key={plat} className="flex items-center gap-2 min-w-0">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 whitespace-nowrap ${PLATFORM_COLORS[plat] || 'bg-gray-100 text-gray-600'}`}>
                          {plat}
                        </span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-400 rounded-full transition-all"
                            style={{ width: `${(count / stats.total_cvs_generated) * 100}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-5 text-right shrink-0">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <div className="card">
              <div className="flex items-center justify-between mb-3 gap-2">
                <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" /> Recentes
                </h3>
                <Link href="/history" className="text-xs text-blue-600 hover:underline whitespace-nowrap shrink-0">Ver todos</Link>
              </div>
              <div className="space-y-2">
                {stats.recent_cvs.slice(0, 4).map((cv: any) => (
                  <div key={cv.id} className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 bg-blue-50 rounded-md flex items-center justify-center shrink-0">
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">
                        {cv.job_postings?.title || 'Vaga sem título'}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {cv.job_postings?.company || ''} · {new Date(cv.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}
