// ── components/ActivitySection.tsx ───────────────────────────────────────
// Seção inferior do dashboard: CVs por plataforma + lista de recentes.
// Só renderiza quando há CVs gerados (total_cvs_generated > 0).

import Link from 'next/link'
import { BarChart2, Clock, FileText } from 'lucide-react'
import { PLATFORM_COLORS } from '../constants'
import type { DashboardStats } from '../types'

type Props = {
  stats: DashboardStats
}

export function ActivitySection({ stats }: Props) {
  if (stats.total_cvs_generated === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

      {/* CVs por plataforma */}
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
                    <div
                      className="h-full bg-blue-400 rounded-full transition-all"
                      style={{ width: `${(count / stats.total_cvs_generated) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-5 text-right shrink-0">{count}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* CVs recentes */}
      <div className="card">
        <div className="flex items-center justify-between mb-3 gap-2">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <Clock className="w-4 h-4 shrink-0" /> Recentes
          </h3>
          <Link href="/history" className="text-xs text-blue-600 hover:underline whitespace-nowrap shrink-0">
            Ver todos
          </Link>
        </div>
        <div className="space-y-2">
          {stats.recent_cvs.slice(0, 4).map((cv) => (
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
  )
}
