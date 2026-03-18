// ── components/CtaCards.tsx ───────────────────────────────────────────────
// Grade com os 3 CTAs principais do dashboard (Gerar CV, Perfil, Kanban).
// O card de "Perfil Profissional" recebe desc dinâmica baseada nos stats.

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { CTA_CARDS } from '../constants'
import type { DashboardStats } from '../types'

type Props = {
  stats: DashboardStats | null
}

export function CtaCards({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {CTA_CARDS.map((card) => {
        // Sobrescreve a desc do card de perfil se houver stats disponíveis
        const desc =
          card.href === '/pro-profile' && stats && !stats.profile_complete
            ? `${stats.profile_sections_filled}/${stats.profile_sections_total} seções preenchidas`
            : card.desc

        const Icon = card.icon

        return (
          <Link
            key={card.href}
            href={card.href}
            className={`card flex items-center gap-3 ${card.hoverBorderClass} hover:shadow-md transition-all group animate-fade-in`}
          >
            <div className={`w-10 h-10 ${card.bgClass} rounded-xl flex items-center justify-center shrink-0 transition-colors`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900">{card.title}</p>
              <p className="text-xs text-gray-400 line-clamp-1">{desc}</p>
            </div>
            <ChevronRight className={`w-4 h-4 text-gray-300 ${card.chevronClass} transition-colors shrink-0`} />
          </Link>
        )
      })}
    </div>
  )
}
