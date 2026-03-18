// ── components/StatsGrid.tsx ──────────────────────────────────────────────
// Grade com 4 cards de métricas principais do dashboard.
// Componente visual puro — não tem estado nem efeitos.

import { scoreColorClass, profilePercent, type DashboardStats } from '../types'

type Props = {
  stats: DashboardStats
}

export function StatsGrid({ stats }: Props) {
  const pct = profilePercent(stats.profile_sections_filled, stats.profile_sections_total)

  const pctColor =
    pct >= 70 ? 'text-green-600' :
    pct >= 40 ? 'text-yellow-600' :
    'text-red-500'

  const items = [
    {
      val: stats.total_cvs_generated,
      label: 'CVs gerados',
      cls: 'text-blue-600',
    },
    {
      val: Object.keys(stats.platform_breakdown).length,
      label: 'Plataformas',
      cls: 'text-purple-600',
    },
    {
      val: `${pct}%`,
      label: 'Perfil completo',
      cls: pctColor,
    },
    {
      val: stats.last_compatibility?.score ?? '—',
      label: 'Último match',
      cls: stats.last_compatibility
        ? scoreColorClass(stats.last_compatibility.score)
        : 'text-gray-400',
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
      {items.map((s, i) => (
        <div key={i} className={`card text-center animate-slide-up stagger-${i + 1}`}>
          <p className={`text-2xl sm:text-3xl font-bold ${s.cls}`}>{s.val}</p>
          <p className="text-xs text-gray-500 mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  )
}
