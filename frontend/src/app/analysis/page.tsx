'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /analysis.
// Responsabilidade ÚNICA: montar o layout, controlar qual tab está ativa
// e encapsular tudo num <Suspense> (obrigatório por usar useSearchParams).
//
// NÃO deve conter: lógica de API, tipos, componentes visuais.

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, FileText, ChevronLeft, Sparkles, Lightbulb } from 'lucide-react'
import { CompatibilityTab } from './components/CompatibilityTab'
import { SuggestionsTab } from './components/SuggestionsTab'

type Tab = 'compatibility' | 'suggestions'

const TABS = [
  { id: 'compatibility' as Tab, label: 'Compatibilidade com vaga', icon: Sparkles },
  { id: 'suggestions' as Tab, label: 'Melhorar meu perfil', icon: Lightbulb },
]

// AnalysisContent precisa de Suspense porque usa useSearchParams
function AnalysisContent() {
  const searchParams = useSearchParams()
  const initTab: Tab = searchParams.get('tab') === 'suggestions' ? 'suggestions' : 'compatibility'
  const [tab, setTab] = useState<Tab>(initTab)

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg">EnhancedCV</span>
            <span className="text-white mx-1">·</span>
            <span className="text-sm text-white">Análise IA</span>
          </Link>
          <nav>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500"
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 px-2 sm:px-6">
        <div className="flex sm:max-w-3xl sm:mx-auto">
          {TABS.map(t => {
            const active = tab === t.id
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`
                  w-full flex items-center justify-center gap-2
                  px-4 py-3 text-sm font-medium whitespace-nowrap
                  border-b-2 transition-all
                  ${active
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Conteúdo da tab ativa */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-5">
        {tab === 'compatibility' && <CompatibilityTab />}
        {tab === 'suggestions' && <SuggestionsTab />}
      </main>

    </div>
  )
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    }>
      <AnalysisContent />
    </Suspense>
  )
}
