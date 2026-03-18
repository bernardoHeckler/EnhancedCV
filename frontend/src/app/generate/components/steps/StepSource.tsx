// ── components/steps/StepSource.tsx ──────────────────────────────────────
// Step 1 do wizard: seleção da fonte do currículo (perfil, PDF ou ambos).

import { User, FilePlus, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react'
import type { Source } from '../../types'
import { SOURCE_CARDS } from '../../constants'

const ICON_MAP = {
  profile: User,
  pdf:     FilePlus,
  both:    Sparkles,
}

type Props = {
  source:         Source
  hasProfile:     boolean
  loadingProfile: boolean
  onSelectSource: (s: Source) => void
  onContinue:     () => void
  onGoToProfile:  () => void
}

export function StepSource({
  source, hasProfile, loadingProfile,
  onSelectSource, onContinue, onGoToProfile,
}: Props) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">De onde vem seu currículo?</h1>
        <p className="text-gray-500 text-sm mt-1">Escolha a fonte que a IA vai usar para gerar seu CV otimizado.</p>
      </div>

      <div className="space-y-3">
        {SOURCE_CARDS.map((card) => {
          const Icon        = ICON_MAP[card.id]
          const disabled    = card.requiresProfile && !hasProfile && !loadingProfile
          const isSelected  = source === card.id
          const borderColor = isSelected
            ? (card.id === 'both' ? 'border-purple-600 bg-purple-50' : 'border-blue-600 bg-blue-50')
            : 'border-gray-200 bg-white hover:border-blue-300'

          return (
            <button
              key={card.id}
              onClick={() => onSelectSource(card.id)}
              disabled={disabled}
              className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all
                ${borderColor}
                ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Ícone */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? card.activeColor : 'bg-gray-100'}`}>
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-white' : 'text-gray-500'}`} />
                </div>

                {/* Texto */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-gray-900 text-sm sm:text-base">{card.title}</p>

                    {/* Badge dinâmico para card "profile" */}
                    {card.id === 'profile' && !loadingProfile && (
                      !hasProfile
                        ? <span className="text-xs bg-yellow-100 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-full">Perfil vazio</span>
                        : <span className="text-xs bg-green-100 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">✓ Preenchido</span>
                    )}

                    {/* Badge estático (ex: "Recomendado") */}
                    {card.badge && (
                      <span className={`text-xs border px-2 py-0.5 rounded-full ${card.badgeColor}`}>{card.badge}</span>
                    )}
                  </div>

                  <p className="text-sm text-gray-500 mt-0.5">
                    {card.desc}
                    {card.id === 'profile' && !hasProfile && !loadingProfile && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onGoToProfile() }}
                        className="ml-1 text-blue-600 underline"
                      >
                        Preencher agora →
                      </button>
                    )}
                  </p>
                </div>

                {/* Checkmark quando selecionado */}
                {isSelected && (
                  <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${card.checkColor}`} />
                )}
              </div>
            </button>
          )
        })}
      </div>

      <button
        onClick={onContinue}
        disabled={source === 'profile' && !hasProfile}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        Continuar <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
