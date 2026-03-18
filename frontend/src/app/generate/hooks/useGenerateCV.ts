'use client'

// ── hooks/useGenerateCV.ts ────────────────────────────────────────────────
// Hook central do wizard /generate.
// Gerencia:
//   - Estado global do wizard (step, source, campos do formulário)
//   - Carregamento de CVs salvos + verificação de perfil
//   - Upload de PDF (via dropzone callback)
//   - Geração do CV via API
//   - Export PDF e download MD
//   - Reset completo do wizard
//
// ⚙️  Por que centralizar tudo aqui?
// O wizard tem estado compartilhado entre steps (ex: `selectedCV` definido
// no step "upload" é consumido no step "job" e no payload da geração).
// Se esse estado ficasse em cada step separado, precisaríamos de prop drilling
// ou Context. Um único hook é mais simples para este caso.

import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useDropzone } from 'react-dropzone'
import { supabase } from '@/lib/supabase'
import { uploadCV, listCVs } from '@/lib/api'
import { exportCVtoPDF } from '@/lib/exportPdf'
import type { Step, Source, CVFile } from '../types'

export function useGenerateCV() {
  const router = useRouter()

  // ── Wizard navigation ─────────────────────────────────────────────────
  const [step,   setStep]   = useState<Step>('source')
  const [source, setSource] = useState<Source>('profile')
  const [error,  setError]  = useState('')

  // ── CV base (upload) ──────────────────────────────────────────────────
  const [uploading,   setUploading]   = useState(false)
  const [selectedCV,  setSelectedCV]  = useState<CVFile | null>(null)
  const [savedCVs,    setSavedCVs]    = useState<CVFile[]>([])
  const [loadingCVs,  setLoadingCVs]  = useState(true)

  // ── Perfil profissional ───────────────────────────────────────────────
  const [hasProfile,      setHasProfile]      = useState(false)
  const [loadingProfile,  setLoadingProfile]  = useState(true)

  // ── Formulário de vaga ────────────────────────────────────────────────
  const [jobDescription, setJobDescription] = useState('')
  const [jobTitle,       setJobTitle]        = useState('')
  const [company,        setCompany]         = useState('')
  const [platform,       setPlatform]        = useState('')

  // ── Resultado ─────────────────────────────────────────────────────────
  const [generatedMd,  setGeneratedMd]  = useState('')
  const [showPreview,  setShowPreview]  = useState(true)
  const [exporting,    setExporting]    = useState(false)
  const [showPrintTip, setShowPrintTip] = useState(false)

  // ── Carregamento inicial ──────────────────────────────────────────────
  useEffect(() => {
    // Lista CVs salvos
    listCVs()
      .then(setSavedCVs)
      .catch(() => {})
      .finally(() => setLoadingCVs(false))

    // Verifica se o perfil profissional tem dados
    async function checkProfile() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) return
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/pro-profile/snapshot`,
          { headers: { Authorization: `Bearer ${session.access_token}` } }
        )
        if (!res.ok) return
        const snap = await res.json()
        setHasProfile(Object.values(snap).some((arr: any) => arr.length > 0))
      } catch {
      } finally {
        setLoadingProfile(false)
      }
    }
    checkProfile()
  }, [])

  // ── Dropzone ──────────────────────────────────────────────────────────
  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0]
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const result = await uploadCV(file)
      setSavedCVs(prev => [result, ...prev])
      setSelectedCV(result)
      setStep('job')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setUploading(false)
    }
  }, [])

  const dropzone = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: uploading,
  })

  // ── Geração do CV ─────────────────────────────────────────────────────
  async function handleGenerate() {
    if (!jobDescription.trim()) return
    setError('')
    setStep('generating')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sessão expirada.')

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cv/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          job_description: jobDescription,
          job_title:  jobTitle  || undefined,
          company:    company   || undefined,
          platform:   platform  || undefined,
          use_profile: source === 'profile' || source === 'both',
          cv_id: (source === 'pdf' || source === 'both') ? selectedCV?.id : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro ao gerar CV.')
      setGeneratedMd(data.content_md)
      setStep('result')
    } catch (e: any) {
      setError(e.message)
      setStep('job')
    }
  }

  // ── Export PDF ────────────────────────────────────────────────────────
  async function handleExportPDF() {
    setExporting(true)
    setError('')
    setShowPrintTip(false)
    try {
      setShowPreview(true)
      await new Promise(r => setTimeout(r, 200)) // aguarda preview montar no DOM
      const fileName = ['CV', jobTitle || 'gerado', company || '', 'EnhancedCV']
        .filter(Boolean)
        .join('_')
        .replace(/\s+/g, '_') + '.pdf'
      await exportCVtoPDF('cv-result-preview', fileName)
      setShowPrintTip(true)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setExporting(false)
    }
  }

  // ── Download Markdown ─────────────────────────────────────────────────
  function handleDownloadMd() {
    const blob = new Blob([generatedMd], { type: 'text/plain;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `CV_${jobTitle || 'gerado'}_EnhancedCV.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Reset completo ────────────────────────────────────────────────────
  function handleReset() {
    setStep('source')
    setSource('profile')
    setSelectedCV(null)
    setJobDescription('')
    setJobTitle('')
    setCompany('')
    setPlatform('')
    setGeneratedMd('')
    setError('')
  }

  return {
    // Navigation
    step, setStep, source, setSource, error,
    // CV base
    uploading, selectedCV, setSelectedCV, savedCVs, loadingCVs,
    // Profile
    hasProfile, loadingProfile,
    // Job form
    jobDescription, setJobDescription,
    jobTitle, setJobTitle,
    company, setCompany,
    platform, setPlatform,
    // Result
    generatedMd, setGeneratedMd,
    showPreview, setShowPreview,
    exporting, showPrintTip,
    // Dropzone (expõe o objeto inteiro para o step de upload)
    dropzone,
    // Actions
    handleGenerate, handleExportPDF, handleDownloadMd, handleReset,
    // Router (para redirect de perfil vazio)
    router,
  }
}
