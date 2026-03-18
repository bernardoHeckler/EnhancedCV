// ── components/steps/StepGenerating.tsx ──────────────────────────────────
// Tela de loading enquanto a IA gera o CV.
// Mostra passos dinâmicos baseados na fonte selecionada.
// Componente visual puro — sem estado, sem efeitos.

import { Sparkles, Loader2 } from 'lucide-react'
import type { Source } from '../../types'

type Props = {
  source: Source
}

export function StepGenerating({ source }: Props) {
  const steps = [
    { label: 'Lendo descrição da vaga', always: true },
    { label: 'Carregando perfil profissional', always: false, sources: ['profile', 'both'] as Source[] },
    { label: 'Lendo currículo em PDF',  always: false, sources: ['pdf', 'both'] as Source[] },
    { label: 'Otimizando palavras-chave', always: true },
    { label: 'Estruturando o currículo',  always: true },
  ]

  const visibleSteps = steps.filter(
    s => s.always || s.sources?.includes(source)
  )

  return (
    <div className="flex flex-col items-center justify-center py-20 sm:py-24 text-center gap-6">
      {/* Ícone animado */}
      <div className="relative">
        <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-blue-600" />
        </div>
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
          <Loader2 className="w-4 h-4 text-white animate-spin" />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900">Gerando seu CV com IA...</h2>
        <p className="text-gray-500 text-sm mt-2 max-w-sm">Aguarde 10 a 30 segundos.</p>
      </div>

      <div className="flex flex-col items-start gap-2 text-sm text-gray-400">
        {visibleSteps.map((s, i) => (
          <span key={i}>✦ {s.label}</span>
        ))}
      </div>
    </div>
  )
}
