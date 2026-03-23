'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Página de preços do EnhancedCV.
// Página estática — sem fetch, sem hook. Estado mínimo: modal de upgrade.

import { useState } from 'react'
import Link from 'next/link'
import { Check, Sparkles, FileText } from 'lucide-react'
import UpgradeModal from '@/components/UpgradeModal'
import {
  FREE_FEATURES,
  PRO_FEATURES,
  FAQ_ITEMS,
  HIGHLIGHT_FEATURES,
} from './constants'

export default function PricingPage() {
  const [showUpgrade, setShowUpgrade] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <span className="font-bold text-white">EnhancedCV</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/auth" className="text-sm text-blue-100 hover:text-white">Entrar</Link>
            <Link href="/auth" className="btn-primary text-sm px-4 py-2">Começar grátis</Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-16">

        {/* Hero */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-blue-700 text-xs font-medium">100% brasileiro · Pix nativo</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Preço simples e justo</h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            Comece grátis, faça upgrade quando precisar de mais.
            Cancele quando quiser — sem pegadinhas.
          </p>
        </div>

        {/* Cards de planos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto mb-14">

          {/* Free */}
          <div className="card">
            <div className="mb-4">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-1">Free</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">R$0</span>
                <span className="text-gray-400 text-sm">/mês</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Para experimentar</p>
            </div>
            <div className="space-y-2.5 mb-6">
              {FREE_FEATURES.map(f => (
                <div key={f} className="flex items-start gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />{f}
                </div>
              ))}
            </div>
            <Link href="/auth"
              className="btn-secondary w-full flex items-center justify-center gap-2 py-2.5">
              Começar grátis
            </Link>
          </div>

          {/* Pro */}
          <div className="card border-blue-300 bg-blue-50/30 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Mais popular
              </span>
            </div>
            <div className="mb-4">
              <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-1">Pro</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-bold text-gray-900">R$39</span>
                <span className="text-gray-400 text-sm">/mês</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">Via Pix · R$0,80 de taxa</p>
            </div>
            <div className="space-y-2.5 mb-6">
              {PRO_FEATURES.map(f => (
                <div key={f} className="flex items-start gap-2 text-sm text-gray-700">
                  <Check className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />{f}
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowUpgrade(true)}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
            >
              <Sparkles className="w-4 h-4" /> Assinar Pro
            </button>
          </div>
        </div>

        {/* Features destaque */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-14">
          {HIGHLIGHT_FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card text-center">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-blue-600" />
              </div>
              <p className="font-semibold text-gray-900 text-sm mb-1">{title}</p>
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-xl mx-auto space-y-4">
          <h2 className="text-lg font-bold text-gray-900 text-center mb-6">Perguntas frequentes</h2>
          {FAQ_ITEMS.map(({ q, a }) => (
            <div key={q} className="card">
              <p className="font-semibold text-gray-900 text-sm mb-1">{q}</p>
              <p className="text-sm text-gray-500">{a}</p>
            </div>
          ))}
        </div>
      </main>

      {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} />}
    </div>
  )
}
