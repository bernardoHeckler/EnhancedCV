// ── components/ProgressBar.tsx ────────────────────────────────────────────
// Barra de progresso do wizard com steps numerados.
// Componente visual puro — recebe apenas o step atual e renderiza.

import { CheckCircle2 } from 'lucide-react'
import { STEPS_MAP, STEP_LABELS, type Step } from '../types'

type Props = {
  step: Step
}

export function ProgressBar({ step }: Props) {
  const current = STEPS_MAP[step]

  return (
    <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3">
      <div className="flex items-center justify-center">
        {STEP_LABELS.map((label, i) => {
          const done   = i < current
          const active = i === current

          return (
            <div key={i} className="flex items-center">
              <div className="flex flex-col items-center mx-2">
                {/* Círculo do step */}
                <div className={`
                  w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all
                  ${done   ? 'bg-blue-600 border-blue-600'  : ''}
                  ${active ? 'bg-white border-blue-600'     : ''}
                  ${!done && !active ? 'bg-white border-gray-200' : ''}
                `}>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  ) : (
                    <span className={`text-sm font-medium
                      ${active ? 'text-blue-600' : 'text-gray-400'}
                    `}>
                      {i + 1}
                    </span>
                  )}
                </div>

                {/* Label (oculto no mobile) */}
                <span className={`
                  text-xs mt-1 font-medium hidden sm:block
                  ${active ? 'text-blue-600'  : ''}
                  ${done   ? 'text-gray-500'  : ''}
                  ${!done && !active ? 'text-gray-300' : ''}
                `}>
                  {label}
                </span>
              </div>

              {/* Linha conectora entre steps */}
              {i < STEP_LABELS.length - 1 && (
                <div className="w-12 h-[2px] mx-1 relative">
                  <div className="absolute inset-0 bg-gray-200 rounded-full" />
                  <div className={`absolute inset-0 bg-blue-600 rounded-full transition-all ${done ? 'w-full' : 'w-0'}`} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
