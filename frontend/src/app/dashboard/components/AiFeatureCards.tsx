// ── components/AiFeatureCards.tsx ─────────────────────────────────────────
// Cards de acesso rápido às features de IA (Análise + Sugestões de perfil).
// Componente visual puro — sem estado, apenas renderiza as constantes.

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { AI_FEATURE_CARDS } from '../constants'

export function AiFeatureCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
      {AI_FEATURE_CARDS.map(({ href, icon: Icon, iconBg, iconColor, title, desc }) => (
        <Link
          key={href}
          href={href}
          className="card flex items-start gap-4 hover:border-blue-300 hover:shadow-md transition-all group cursor-pointer"
        >
          <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{desc}</p>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 mt-0.5 shrink-0 transition-colors" />
        </Link>
      ))}
    </div>
  )
}
