'use client'

// ── hooks/useHistory.ts ───────────────────────────────────────────────────
// Hook da rota /history.
// Gerencia:
//   - Carregamento da lista de CVs gerados
//   - Estado de UI: qual CV está expandido e qual está exportando
//   - Ações: exportar PDF e baixar Markdown

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { exportCVtoPDF } from '@/lib/exportPdf'
import { type GeneratedCV, buildPdfFileName, buildMdFileName } from '../types'

export function useHistory() {
  const router = useRouter()

  const [cvs,          setCvs]          = useState<GeneratedCV[]>([])
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')
  const [expanded,     setExpanded]     = useState<string | null>(null)
  const [exporting,    setExporting]    = useState<string | null>(null)
  const [showPrintTip, setShowPrintTip] = useState(false)

  // ── Carrega CVs ao montar ─────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.push('/'); return }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/cv/generated`,
          { headers: { Authorization: `Bearer ${session.access_token}` } }
        )
        if (!res.ok) throw new Error('Erro ao carregar histórico.')
        setCvs(await res.json())
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Toggle de expand ──────────────────────────────────────────────────
  function toggleExpand(id: string) {
    setExpanded(prev => prev === id ? null : id)
  }

  // ── Export PDF ────────────────────────────────────────────────────────
  // Garante que o preview está visível antes de acionar o export,
  // pois exportCVtoPDF captura o DOM pelo ID.
  async function handleExportPDF(cv: GeneratedCV) {
    setExporting(cv.id)
    setShowPrintTip(false)
    try {
      setExpanded(cv.id)                        // abre preview se fechado
      await new Promise(r => setTimeout(r, 400)) // aguarda DOM renderizar
      await exportCVtoPDF(`cv-preview-${cv.id}`, buildPdfFileName(cv))
      setShowPrintTip(true)
    } catch (e: any) {
      setError(`Erro ao exportar: ${e.message}`)
    } finally {
      setExporting(null)
    }
  }

  // ── Download Markdown ─────────────────────────────────────────────────
  function handleDownloadMd(cv: GeneratedCV) {
    const blob = new Blob([cv.content_md], { type: 'text/plain;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = buildMdFileName(cv)
    a.click()
    URL.revokeObjectURL(url)
  }

  return {
    cvs,
    loading,
    error,
    expanded,
    exporting,
    showPrintTip,
    toggleExpand,
    handleExportPDF,
    handleDownloadMd,
    navigateToGenerate: () => router.push('/generate'),
  }
}
