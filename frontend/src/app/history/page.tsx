'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import CVPreview from '@/components/CVPreview'
import { exportCVtoPDF } from '@/lib/exportPdf'
import Link from 'next/link'
import {
  ChevronLeft, Download, Eye, EyeOff, Briefcase,
  Calendar, Bot, Loader2, FileText, AlertCircle, History
} from 'lucide-react'

type GeneratedCV = {
  id: string
  content_md: string
  ai_model: string
  version: number
  created_at: string
  job_postings: {
    title: string | null
    company: string | null
    platform: string | null
  } | null
}

export default function HistoryPage() {
  const router = useRouter()
  const [cvs, setCvs]               = useState<GeneratedCV[]>([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [expanded, setExpanded]     = useState<string | null>(null)
  const [exporting, setExporting]   = useState<string | null>(null)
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
        const data = await res.json()
        setCvs(data)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  async function handleExportPDF(cv: GeneratedCV) {
    setExporting(cv.id)
    setShowPrintTip(false)
    try {
      setExpanded(cv.id)
      await new Promise(r => setTimeout(r, 400))
      const jobTitle = cv.job_postings?.title || 'CV'
      const company  = cv.job_postings?.company || ''
      const fileName = `CV_${jobTitle}${company ? `_${company}` : ''}_EnhancedCV.pdf`
        .replace(/\s+/g, '_')
      await exportCVtoPDF(`cv-preview-${cv.id}`, fileName)
      setShowPrintTip(true)
    } catch (e: any) {
      setError(`Erro ao exportar: ${e.message}`)
    } finally {
      setExporting(null)
    }
  }

  function handleDownloadMd(cv: GeneratedCV) {
    const blob = new Blob([cv.content_md], { type: 'text/plain;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `CV_${cv.job_postings?.title || 'gerado'}_EnhancedCV.md`.replace(/\s+/g, '_')
    a.click()
    URL.revokeObjectURL(url)
  }

  const platformColors: Record<string, string> = {
    Gupy:     'bg-orange-50 text-orange-700 border-orange-200',
    LinkedIn: 'bg-blue-50 text-blue-700 border-blue-200',
    Indeed:   'bg-purple-50 text-purple-700 border-purple-200',
    Catho:    'bg-green-50 text-green-700 border-green-200',
    Infojobs: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  }
  const total = cvs.length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">

          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg hidden sm:inline">EnhancedCV</span>
            <span className="text-white mx-1 hidden md:block">·</span>
            <span className="text-sm text-white">Histórico de candidaturas</span>
            {total > 0 && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{total} no total</span>
            )}
          </Link>

          {/* Nav — ícone + label no desktop, só ícone no mobile */}
          <nav className="flex items-center gap-3">
            {[
              { href: '/dashboard',  Icon: History,    label: 'Voltar',     color: 'text-blue-100 hover:text-white hover:bg-blue-500' },
            ].map(({ href, Icon, label, color }) => (
              <Link key={href} href={href}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all ${color}`}>
                <ChevronLeft className="w-5 h-5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>


      <main className="max-w-3xl mx-auto px-4 py-8 space-y-5">

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {showPrintTip && (
          <div className="mb-4 p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-3 text-sm">
            <span className="text-blue-500 text-lg leading-none">💡</span>
            <div className="text-blue-800">
              <strong>Para remover data e URL do rodapé:</strong> no diálogo de impressão, clique em{' '}
              <strong>"Mais configurações"</strong> e desmarque <strong>"Cabeçalhos e rodapés"</strong>.
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Seus CVs gerados</h1>
          {!loading && (
            <span className="text-sm text-gray-400">
              {cvs.length} {cvs.length === 1 ? 'currículo' : 'currículos'}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center space-y-3">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="text-gray-500 text-sm">Carregando histórico...</p>
            </div>
          </div>
        ) : cvs.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-4xl mb-4">📭</p>
            <p className="font-semibold text-gray-700 text-lg">Nenhum CV gerado ainda</p>
            <p className="text-gray-400 text-sm mt-2 mb-6">
              Gere seu primeiro CV otimizado para uma vaga.
            </p>
            <button onClick={() => router.push('/generate')} className="btn-primary">
              Gerar primeiro CV
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {cvs.map(cv => {
              const platform = cv.job_postings?.platform
              const isExpanded = expanded === cv.id
              const isExporting = exporting === cv.id

              return (
                <div key={cv.id} className="card p-0 overflow-hidden">

                  {/* Card header */}
                  <div className="p-5 flex items-start gap-4 md:flex-row flex-col md:items-center md:justify-between">
                    <div className="hidden md:flex w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {cv.job_postings?.title || 'Vaga sem título'}
                        </h3>
                        {cv.version > 1 && (
                          <span className="text-xs bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 rounded-full">
                            v{cv.version}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        {cv.job_postings?.company && (
                          <span className="text-gray-400 text-sm"> {cv.job_postings.company}</span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {new Date(cv.created_at).toLocaleDateString('pt-BR', {
                            day: '2-digit', month: 'short'
                          })}
                        </span>
                        {platform && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${platformColors[platform] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                            {platform}
                          </span>
                        )}
                        {/* <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Bot className="w-3 h-3" />
                          {cv.ai_model}
                        </span> */}
                      </div>
                    </div>

                    {/* Ações */}
                    <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
                      <button
                        onClick={() => setExpanded(isExpanded ? null : cv.id)}
                        className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-3 py-1.5 w-full md:w-auto"
                      >
                        {isExpanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {isExpanded ? 'Fechar' : 'Visualizar'}
                      </button>
                      <button
                        onClick={() => handleDownloadMd(cv)}
                        className="btn-secondary text-xs flex items-center justify-center gap-1.5 px-3 py-1.5 w-full md:w-auto"
                        title="Baixar .md"
                      >
                        <Download className="w-3.5 h-3.5" />
                        .md
                      </button>
                      <button
                        onClick={() => handleExportPDF(cv)}
                        disabled={isExporting}
                        className="btn-primary text-xs flex items-center justify-center gap-1.5 px-3 py-1.5 w-full md:w-auto"
                        title="Exportar PDF"
                      >
                        {isExporting
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Download className="w-3.5 h-3.5" />
                        }
                        PDF
                      </button>
                    </div>
                  </div>

                  {/* Preview expandível */}
                  {isExpanded && (
                    <div className="border-t border-gray-100">
                      <div className="bg-gray-50 px-5 py-2 flex items-center justify-between">
                        <span className="text-xs text-gray-400 font-medium">PREVIEW RENDERIZADO</span>
                        <button
                          onClick={() => handleExportPDF(cv)}
                          disabled={isExporting}
                          className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                        >
                          {isExporting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                          Exportar este CV em PDF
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
