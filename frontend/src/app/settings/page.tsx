'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /settings.
// Página read-only de visualização da configuração de modelos de IA.

import Link from 'next/link'
import { Cpu, ChevronLeft, Loader2, Info, FileText } from 'lucide-react'
import { useSettings }    from './hooks/useSettings'
import { RouteCard }      from './components/RouteCard'
import { LimitsLegend }   from './components/LimitsLegend'

export default function SettingsPage() {
  const { config, loading } = useSettings()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <span className="font-bold text-white text-lg">EnhancedCV</span>
            </Link>
            <span className="text-white mx-1">·</span>
            <span className="text-sm text-white">Modelos de IA</span>
            <Cpu className="text-blue-100 w-4 h-4" />
          </div>
          <Link href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">

        {/* Info card */}
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-50/50 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 shrink-0">
              <Info className="w-4 h-4 text-blue-600" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">Roteamento inteligente</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                O sistema escolhe automaticamente o modelo ideal para cada tarefa.
                Se o principal atingir o limite, o fallback ativa sem interrupções.
              </p>
            </div>
          </div>
        </div>

        {/* Lista de tarefas */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : config ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-gray-900">Configuração por tarefa</h2>
              <span className="text-xs text-gray-400">{config.routing.length} tarefas</span>
            </div>
            {config.routing.map(item => (
              <RouteCard key={item.task} item={item} />
            ))}
          </div>
        ) : null}

        {/* Legenda de limites */}
        <LimitsLegend />

      </main>
    </div>
  )
}
