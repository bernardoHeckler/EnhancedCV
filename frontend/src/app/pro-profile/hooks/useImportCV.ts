'use client'

// ── hooks/useImportCV.ts ──────────────────────────────────────────────────
// Hook do modal de importação de CV via PDF.
// Gerencia: seleção de arquivo, drag, extração via API e preview dos dados.

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import type { ProfileData } from '../types'

export function useImportCV() {
  const [file,     setFile]     = useState<File | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [preview,  setPreview]  = useState<Partial<ProfileData> | null>(null)
  const [dragging, setDragging] = useState(false)

  const fileRef  = useRef<HTMLInputElement>(null)
  const tokenRef = useRef<string>('')

  async function getToken(): Promise<string> {
    if (tokenRef.current) return tokenRef.current
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Sessão expirada')
    tokenRef.current = session.access_token
    return tokenRef.current
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f?.type === 'application/pdf') { setFile(f); setError('') }
    else setError('Apenas arquivos PDF são aceitos.')
  }

  function handleFileSelect(f: File | undefined) {
    if (f) { setFile(f); setError('') }
  }

  async function handleExtract() {
    if (!file) return
    setLoading(true); setError(''); setPreview(null)
    try {
      const token = await getToken()
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/pro-profile/extract`,
        { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro ao processar PDF.')
      setPreview(data)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    setPreview(null)
    setFile(null)
    setError('')
  }

  // Contagens do preview para exibição no modal
  const counts = preview ? {
    exp:  (preview.experiences    ?? []).length,
    skill:(preview.skills          ?? []).length,
    edu:  (preview.education       ?? []).length,
    proj: (preview.projects        ?? []).length,
    cert: (preview.certifications  ?? []).length,
    lang: (preview.languages       ?? []).length,
  } : null

  return {
    file, loading, error, preview, dragging, counts,
    fileRef,
    setDragging,
    handleDrop,
    handleFileSelect,
    handleExtract,
    handleReset,
  }
}
