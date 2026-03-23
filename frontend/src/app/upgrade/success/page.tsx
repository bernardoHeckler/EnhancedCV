'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Página de confirmação de upgrade para o plano Pro.
// Lógica única: redirect automático para /dashboard após 5s.
// Sem fetch, sem formulário, sem estado além do router.

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, Sparkles, ArrowRight } from 'lucide-react'

const UNLOCKED_FEATURES = [
  'CVs ilimitados desbloqueados',
  'Análises de compatibilidade ilimitadas',
  'Importação de CV via PDF ativa',
]

const REDIRECT_DELAY_MS = 5000

export default function UpgradeSuccessPage() {
  const router = useRouter()

  useEffect(() => {
    const t = setTimeout(() => router.replace('/dashboard'), REDIRECT_DELAY_MS)
    return () => clearTimeout(t)
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 max-w-sm w-full text-center space-y-5">

        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bem-vindo ao Pro! 🎉</h1>
          <p className="text-gray-500 text-sm mt-2">
            Seu pagamento foi confirmado. Todos os recursos Pro já estão disponíveis.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-left space-y-2">
          {UNLOCKED_FEATURES.map(f => (
            <div key={f} className="flex items-center gap-2 text-sm text-blue-800">
              <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              {f}
            </div>
          ))}
        </div>

        <Link href="/dashboard"
          className="btn-primary w-full flex items-center justify-center gap-2">
          Ir para o dashboard <ArrowRight className="w-4 h-4" />
        </Link>

        <p className="text-xs text-gray-400">
          Redirecionando automaticamente em {REDIRECT_DELAY_MS / 1000} segundos...
        </p>
      </div>
    </div>
  )
}
