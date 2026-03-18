'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /onboarding.
// Responsabilidade: conectar o hook aos steps e renderizar o shell do wizard.

import { FileText, Loader2, ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import { STEPS } from './constants'
import { useOnboarding }        from './hooks/useOnboarding'
import { OnboardingStepper }    from './components/ui'
import {
  StepIdentification,
  StepLocation,
  StepJobType,
  StepLinks,
} from './components/steps'

export default function OnboardingPage() {
  const o = useOnboarding()

  // Loading inicial — aguarda verificação de sessão e pré-preenchimento
  if (o.initLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          <p className="text-sm text-gray-400">Carregando seu perfil...</p>
        </div>
      </div>
    )
  }

  const prefilledCount = o.prefilled.size

  // Props comuns a todos os steps
  const stepProps = {
    form:      o.form,
    setField:  o.setField,
    prefilled: o.prefilled,
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">EnhancedCV</span>
        </div>

        {/* Banner de pré-preenchimento — só no step 1 */}
        {prefilledCount > 0 && o.step === 1 && (
          <div className="flex items-start gap-2.5 mb-6 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
            <Sparkles className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-700">
              Pré-preenchemos <strong>{prefilledCount} campo{prefilledCount > 1 ? 's' : ''}</strong> com
              os dados da sua conta. Confirme ou ajuste antes de continuar.
            </p>
          </div>
        )}

        {/* Stepper */}
        <OnboardingStepper currentStep={o.step} />

        {/* Card do step ativo */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          {/* Erro */}
          {o.error && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{o.error}</span>
            </div>
          )}

          {/* Steps */}
          {o.step === 1 && <StepIdentification {...stepProps} />}
          {o.step === 2 && <StepLocation       {...stepProps} />}
          {o.step === 3 && <StepJobType        {...stepProps} toggleJobType={o.toggleJobType} />}
          {o.step === 4 && <StepLinks          {...stepProps} />}

          {/* Navegação */}
          <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
            <button
              type="button"
              disabled={o.step === 1}
              onClick={() => o.setStep(s => s - 1)}
              className="flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600
                hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>

            <span className="text-xs text-gray-400 font-medium tabular-nums">
              {o.step} / {STEPS.length}
            </span>

            {o.step < STEPS.length ? (
              <button
                type="button"
                disabled={!o.canAdvance()}
                onClick={() => o.setStep(s => s + 1)}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
                  disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm"
              >
                Próximo <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={o.saving || !o.canAdvance()}
                onClick={o.handleFinish}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
                  disabled:opacity-60 disabled:pointer-events-none transition-all shadow-sm"
              >
                {o.saving
                  ? <><Loader2      className="w-4 h-4 animate-spin" /> Salvando...</>
                  : <><CheckCircle2 className="w-4 h-4" /> Concluir</>
                }
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Você pode editar tudo isso depois em{' '}
          <span className="text-blue-500 cursor-pointer" onClick={() => window.location.href = '/settings'}>
            Configurações
          </span>.
        </p>
      </div>
    </div>
  )
}
