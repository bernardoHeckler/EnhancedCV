'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /history.
// Responsabilidade: layout, renderização condicional e orquestração
// dos componentes com dados vindos de useHistory.

import Link from 'next/link'
import { ChevronLeft, FileText, AlertCircle } from 'lucide-react'
import { useHistory }      from './hooks/useHistory'
import { CVCard }          from './components/CVCard'
import { HistorySkeleton } from './components/HistorySkeleton'

export default function HistoryPage() {
  const h = useHistory()

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
            <span className="text-white mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white">Histórico</span>
            {!h.loading && h.cvs.length > 0 && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full ml-1">
                {h.cvs.length}
              </span>
            )}
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-5">

        {/* Erro */}
        {h.error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{h.error}</p>
          </div>
        )}

        {/* Dica de impressão (após export PDF) */}
        {h.showPrintTip && (
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm">
            <span className="text-blue-500 text-lg leading-none">💡</span>
            <p className="text-blue-800">
              <strong>Para remover data e URL do rodapé:</strong> no diálogo de impressão,
              clique em <strong>"Mais configurações"</strong> e desmarque{' '}
              <strong>"Cabeçalhos e rodapés"</strong>.
            </p>
          </div>
        )}

        {/* Título + contagem */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Seus CVs gerados</h1>
          {!h.loading && (
            <span className="text-sm text-gray-400">
              {h.cvs.length} {h.cvs.length === 1 ? 'currículo' : 'currículos'}
            </span>
          )}
        </div>

        {/* Loading skeleton */}
        {h.loading && <HistorySkeleton />}

        {/* Empty state */}
        {!h.loading && h.cvs.length === 0 && (
          <div className="card text-center py-16">
            <p className="text-4xl mb-4">📭</p>
            <p className="font-semibold text-gray-700 text-lg">Nenhum CV gerado ainda</p>
            <p className="text-gray-400 text-sm mt-2 mb-6">Gere seu primeiro CV otimizado para uma vaga.</p>
            <button onClick={h.navigateToGenerate} className="btn-primary">
              Gerar primeiro CV
            </button>
          </div>
        )}

        {/* Lista de CVs */}
        {!h.loading && h.cvs.length > 0 && (
          <div className="space-y-4">
            {h.cvs.map(cv => (
              <CVCard
                key={cv.id}
                cv={cv}
                isExpanded={h.expanded === cv.id}
                isExporting={h.exporting === cv.id}
                onToggle={h.toggleExpand}
                onExportPDF={h.handleExportPDF}
                onDownloadMd={h.handleDownloadMd}
              />
            ))}
          </div>
        )}

      </main>
    </div>
  )
}
