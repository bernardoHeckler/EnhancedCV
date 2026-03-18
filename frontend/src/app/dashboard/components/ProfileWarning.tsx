// ── components/ProfileWarning.tsx ────────────────────────────────────────
// Banner amarelo exibido quando o perfil está incompleto.
// Só renderiza se: perfil incompleto E há seções faltantes.

import Link from 'next/link'
import { TrendingUp } from 'lucide-react'
import type { DashboardStats, MissingSection } from '../types'

type Props = {
  stats: DashboardStats
  missingSections: MissingSection[]
}

export function ProfileWarning({ stats, missingSections }: Props) {
  // Guard: não renderiza se não houver nada a mostrar
  if (stats.profile_complete || missingSections.length === 0) return null

  return (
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
        <p className="text-xs text-yellow-700 mt-2">
          Um perfil completo melhora a qualidade dos CVs gerados.
        </p>
      </div>

      <Link href="/pro-profile" className="btn-primary text-xs px-3 py-1.5 shrink-0 whitespace-nowrap">
        Completar
      </Link>
    </div>
  )
}
