'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /dashboard.
// Responsabilidade ÚNICA: orquestrar o layout e delegar dados/UI
// para hooks e componentes especializados.
//
// NÃO deve conter: lógica de fetch, tipos, constantes visuais.

import { TrendingUp } from 'lucide-react'
import DashboardCharts from '@/components/DashboardCharts'

import { useDashboardData }  from './hooks/useDashboardData'
import { DashboardHeader }   from './components/DashboardHeader'
import { StatsGrid }         from './components/StatsGrid'
import { CtaCards }          from './components/CtaCards'
import { AiFeatureCards }    from './components/AiFeatureCards'
import { ProfileWarning }    from './components/ProfileWarning'
import { ActivitySection }   from './components/ActivitySection'
import {
  StatsSkeleton,
  RecentsSkeleton,
} from './components/Skeletons'

export default function DashboardPage() {
  const { userName, avatarUrl, stats, missingSections, loading, handleLogout } = useDashboardData()

  return (
    <div className="min-h-screen bg-gray-50">

      <DashboardHeader onLogout={handleLogout} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fade-in">

        {/* Saudação */}
        <div className="flex items-center gap-3 sm:gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              className="w-10 h-10 sm:w-20 sm:h-20 rounded-2xl object-cover border border-gray-200 shrink-0"
            />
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

        {/* Stats (com skeleton) */}
        {loading
          ? <StatsSkeleton />
          : stats && <StatsGrid stats={stats} />
        }

        {/* CTAs principais — aparecem mesmo sem stats */}
        <CtaCards stats={stats} />

        {/* Features de IA */}
        <AiFeatureCards />

        {/* Gráficos de performance */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-gray-700">Performance</h2>
          </div>
          <DashboardCharts />
        </div>

        {/* Banner: perfil incompleto */}
        {stats && (
          <ProfileWarning stats={stats} missingSections={missingSections} />
        )}

        {/* Plataformas + recentes (com skeleton) */}
        {loading
          ? <RecentsSkeleton />
          : stats && <ActivitySection stats={stats} />
        }

      </main>
    </div>
  )
}
