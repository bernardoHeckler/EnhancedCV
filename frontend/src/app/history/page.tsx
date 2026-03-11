'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import CVPreview from '@/components/CVPreview'
import { exportCVtoPDF } from '@/lib/exportPdf'
import Link from 'next/link'
import {
  ChevronLeft, Download, Eye, EyeOff, Briefcase,
  Calendar, Loader2, FileText, AlertCircle
} from 'lucide-react'

type GeneratedCV = {
  id: string
  content_md: string
  ai_model: string
  version: number
  created_at: string
  job_postings: {
    title:    string | null
    company:  string | null
    platform: string | null
  } | null
}

// ── Skeleton ──────────────────────────────────────────────────────────────
function HistorySkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="card p-0 overflow-hidden">
          <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
            {/* Icon placeholder */}
            <div className="w-10 h-10 rounded-xl bg-gray-200 shrink-0 hidden sm:block" />
            {/* Text */}
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-48" />
              <div className="flex items-center gap-3">
                <div className="h-3 bg-gray-100 rounded w-24" />
                <div className="h-3 bg-gray-100 rounded w-16" />
              </div>
            </div>
            {/* Buttons */}
            <div className="flex gap-2 shrink-0">
              <div className="h-7 w-20 bg-gray-100 rounded-lg" />
              <div className="h-7 w-14 bg-gray-100 rounded-lg" />
              <div className="h-7 w-14 bg-gray-200 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

const PLATFORM_COLORS: Record<string, string> = {
  Gupy:     'bg-orange-50 text-orange-700 border-orange-200',
  LinkedIn: 'bg-blue-50 text-blue-700 border-blue-200',
  Indeed:   'bg-purple-50 text-purple-700 border-purple-200',
  Catho:    'bg-green-50 text-green-700 border-green-200',
  Infojobs: 'bg-yellow-50 text-yellow-700 border-yellow-200',
}

export default function HistoryPage() {
  const router = useRouter()
  const [cvs, setCvs]                   = useState<GeneratedCV[]>([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [expanded, setExpanded]         = useState<string | null>(null)
  const [exporting, setExporting]       = useState<string | null>(null)
  const [showPrintTip, setShowPrintTip] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.push('/'); return }
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cv/generated`, {
          headers: { Authorization: `Bearer ${session.access_token}` }
        })
        if (!res.ok) throw new Error('Erro ao carregar histórico.')
        setCvs(await res.json())
      } catch (e: any) { setError(e.message) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  async function handleExportPDF(cv: GeneratedCV) {
    setExporting(cv.id); setShowPrintTip(false)
    try {
      setExpanded(cv.id)
      await new Promise(r => setTimeout(r, 400))
      const fileName = `CV_${cv.job_postings?.title || 'CV'}${cv.job_postings?.company ? `_${cv.job_postings.company}` : ''}_EnhancedCV.pdf`
        .replace(/\s+/g, '_')
      await exportCVtoPDF(`cv-preview-${cv.id}`, fileName)
      setShowPrintTip(true)
    } catch (e: any) { setError(`Erro ao exportar: ${e.message}`) }
    finally { setExporting(null) }
  }

  function handleDownloadMd(cv: GeneratedCV) {
    const blob = new Blob([cv.content_md], { type: 'text/plain;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `CV_${cv.job_postings?.title || 'gerado'}_EnhancedCV.md`.replace(/\s+/g, '_')
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow shrink-0">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
            <span className="text-white mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white">Histórico</span>
            {!loading && cvs.length > 0 && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full ml-1">{cvs.length}</span>
            )}
          </Link>
          <Link href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-5">

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {showPrintTip && (
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm">
            <span className="text-blue-500 text-lg leading-none">💡</span>
            <p className="text-blue-800">
              <strong>Para remover data e URL do rodapé:</strong> no diálogo de impressão, clique em{' '}
              <strong>"Mais configurações"</strong> e desmarque <strong>"Cabeçalhos e rodapés"</strong>.
            </p>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Seus CVs gerados</h1>
          {!loading && (
            <span className="text-sm text-gray-400">
              {cvs.length} {cvs.length === 1 ? 'currículo' : 'currículos'}
            </span>
          )}
        </div>

        {/* Skeleton */}
        {loading && <HistorySkeleton />}

        {/* Empty state */}
        {!loading && cvs.length === 0 && (
          <div className="card text-center py-16">
            <p className="text-4xl mb-4">📭</p>
            <p className="font-semibold text-gray-700 text-lg">Nenhum CV gerado ainda</p>
            <p className="text-gray-400 text-sm mt-2 mb-6">Gere seu primeiro CV otimizado para uma vaga.</p>
            <button onClick={() => router.push('/generate')} className="btn-primary">
              Gerar primeiro CV
            </button>
          </div>
        )}

        {/* Lista de CVs */}
        {!loading && cvs.length > 0 && (
          <div className="space-y-4">
            {cvs.map(cv => {
              const platform   = cv.job_postings?.platform
              const isExpanded = expanded === cv.id
              const isExporting = exporting === cv.id

              return (
                <div key={cv.id} className="card p-0 overflow-hidden">

                  {/* ── Card header ── */}
                  <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">

                    {/* Ícone — só desktop */}
                    <div className="hidden sm:flex w-10 h-10 bg-blue-50 rounded-xl items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 truncate text-sm sm:text-base">
                          {cv.job_postings?.title || 'Vaga sem título'}
                        </h3>
                        {cv.version > 1 && (
                          <span className="text-xs bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 rounded-full shrink-0">
                            v{cv.version}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 mt-1 flex-wrap">
                        {cv.job_postings?.company && (
                          <span className="text-gray-400 text-xs sm:text-sm truncate">
                            {cv.job_postings.company}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
                          <Calendar className="w-3 h-3" />
                          {new Date(cv.created_at).toLocaleDateString('pt-BR', {
                            day: '2-digit', month: 'short', year: '2-digit'
                          })}
                        </span>
                        {platform && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${PLATFORM_COLORS[platform] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                            {platform}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* ── Ações ── em mobile: grid 3 colunas / desktop: flex row */}
                    <div className="grid grid-cols-3 sm:flex sm:flex-row gap-2 sm:shrink-0">
                      <button
                        onClick={() => setExpanded(isExpanded ? null : cv.id)}
                        className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
                      >
                        {isExpanded
                          ? <><EyeOff className="w-3.5 h-3.5" /><span className="hidden sm:inline">Fechar</span></>
                          : <><Eye    className="w-3.5 h-3.5" /><span>Ver</span></>
                        }
                      </button>
                      <button
                        onClick={() => handleDownloadMd(cv)}
                        className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
                        title="Baixar Markdown"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>.md</span>
                      </button>
                      <button
                        onClick={() => handleExportPDF(cv)}
                        disabled={isExporting}
                        className="btn-primary text-xs flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2"
                        title="Exportar PDF"
                      >
                        {isExporting
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Download className="w-3.5 h-3.5" />}
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>

                  {/* ── Preview expansível ── */}
                  {isExpanded && (
                    <div className="border-t border-gray-100">
                      <div className="bg-gray-50 px-4 sm:px-5 py-2 flex items-center justify-between">
                        <span className="text-xs text-gray-400 font-medium tracking-wide">PREVIEW</span>
                        <button
                          onClick={() => handleExportPDF(cv)}
                          disabled={isExporting}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                          Exportar PDF
                        </button>
                      </div>
                      <div className="overflow-auto max-h-[70vh] border-t border-gray-100">
                        <div id={`cv-preview-${cv.id}`}>
                          <CVPreview content={cv.content_md} id={`cv-content-${cv.id}`} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
