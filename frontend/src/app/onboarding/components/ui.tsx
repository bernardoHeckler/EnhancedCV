// ── components/ui.tsx ────────────────────────────────────────────────────
// Componentes de UI locais do wizard /onboarding.
// Agrupados por serem pequenos e sempre usados juntos.

import { Sparkles, CheckCircle2 } from 'lucide-react'
import { STEPS } from '../constants'

// ── Input padrão ──────────────────────────────────────────────────────────
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white
        text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2
        focus:ring-blue-500/30 focus:border-blue-500 transition-all ${props.className ?? ''}`}
    />
  )
}

// ── Badge "Auto" — indica campo pré-preenchido pelo OAuth ─────────────────
export function AutoBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-50
      border border-blue-200 text-blue-600 text-[10px] font-medium leading-none">
      <Sparkles className="w-2.5 h-2.5" /> Auto
    </span>
  )
}

// ── Stepper de progresso ──────────────────────────────────────────────────
type StepperProps = { currentStep: number }

export function OnboardingStepper({ currentStep }: StepperProps) {
  return (
    <div className="flex items-center justify-center mb-8">
      {STEPS.map((s, i) => {
        const done    = currentStep > s.id
        const current = currentStep === s.id
        const Icon    = s.icon

        return (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center mx-2">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all
                ${done    ? 'bg-blue-600 border-blue-600' :
                  current ? 'bg-white border-blue-600'    :
                            'bg-white border-gray-200'}`}>
                {done
                  ? <CheckCircle2 className="w-4 h-4 text-white" />
                  : <Icon className={`w-4 h-4 ${current ? 'text-blue-600' : 'text-gray-300'}`} />
                }
              </div>
              <span className={`text-xs mt-1 font-medium hidden sm:block
                ${current ? 'text-blue-600' : done ? 'text-gray-500' : 'text-gray-300'}`}>
                {s.title}
              </span>
            </div>

            {i < STEPS.length - 1 && (
              <div className="w-12 h-[2px] mx-1 relative">
                <div className="absolute inset-0 bg-gray-200 rounded-full" />
                <div className={`absolute inset-0 bg-blue-600 rounded-full transition-all
                  ${currentStep > s.id ? 'w-full' : 'w-0'}`} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
