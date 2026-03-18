'use client'

// ── hooks/useOnboarding.ts ────────────────────────────────────────────────
// Hook central do wizard /onboarding.
// Gerencia:
//   - Carregamento e pré-preenchimento via OAuth
//   - Estado do formulário e navegação entre steps
//   - Validação por step (canAdvance)
//   - Save + marcação de onboarding como concluído
//
// ⚙️  PrefilledKeys:
// Set<keyof FormData> que rastreia quais campos vieram do OAuth.
// Usado pelos componentes de step para exibir o badge "Auto" nos campos
// correspondentes — sem esse rastreamento, não haveria como saber.

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { emitProfileUpdated } from '@/lib/profileEvents'
import { EMPTY, TEXT_FIELDS, type FormData, type PrefilledKeys } from '../types'

export function useOnboarding() {
  const router = useRouter()

  const [step,        setStep]        = useState(1)
  const [form,        setForm]        = useState<FormData>(EMPTY)
  const [prefilled,   setPrefilled]   = useState<PrefilledKeys>(new Set())
  const [initLoading, setInitLoading] = useState(true)
  const [saving,      setSaving]      = useState(false)
  const [error,       setError]       = useState('')

  // ── Carrega perfil existente e pré-preenche do OAuth ─────────────────
  useEffect(() => {
    async function init() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.replace('/auth'); return }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/profile/me`,
          { headers: { Authorization: `Bearer ${session.access_token}` }, cache: 'no-store' }
        )

        // 404 = usuário novo sem trigger de profile — prossegue com form vazio
        if (res.status === 404 || !res.ok) { setInitLoading(false); return }

        const profile = await res.json()

        // Já completou onboarding → redireciona para dashboard
        if (profile.onboarding_done) { router.replace('/dashboard'); return }

        // Pré-preenche com campos que vieram do OAuth
        const keys: PrefilledKeys = new Set()
        const merged: FormData    = { ...EMPTY }

        for (const f of TEXT_FIELDS) {
          const val = profile[f]
          if (val && String(val).trim()) {
            ;(merged as any)[f] = val
            keys.add(f)
          }
        }
        if (Array.isArray(profile.job_type) && profile.job_type.length > 0) {
          merged.job_type = profile.job_type
          keys.add('job_type')
        }
        if (Array.isArray(profile.other_links) && profile.other_links.length > 0) {
          merged.other_links = profile.other_links
          keys.add('other_links')
        }

        setForm(merged)
        setPrefilled(keys)
      } catch (e) {
        console.error('[Onboarding] init error:', e)
      } finally {
        setInitLoading(false)
      }
    }
    init()
  }, [router])

  // ── Helpers de formulário ─────────────────────────────────────────────
  function setField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function toggleJobType(t: string) {
    setField('job_type', form.job_type.includes(t)
      ? form.job_type.filter(x => x !== t)
      : [...form.job_type, t]
    )
  }

  // Validação por step — controla o botão "Próximo"
  function canAdvance(): boolean {
    if (step === 1) return form.full_name.trim().length >= 2
    if (step === 3) return form.job_type.length > 0
    return true
  }

  // ── Save final ────────────────────────────────────────────────────────
  async function handleFinish() {
    if (!canAdvance()) return
    setSaving(true); setError('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sessão expirada. Faça login novamente.')

      const token = session.access_token
      const api   = process.env.NEXT_PUBLIC_API_URL

      // Salva o perfil (upsert no backend — nunca falha por linha inexistente)
      const saveRes = await fetch(`${api}/profile/me`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!saveRes.ok) {
        const body = await saveRes.json().catch(() => ({}))
        throw new Error(body.detail || `Erro ${saveRes.status} ao salvar perfil.`)
      }

      // Marca onboarding como concluído (não crítico se falhar)
      const doneRes = await fetch(`${api}/profile/me/complete-onboarding`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!doneRes.ok) {
        console.warn('[Onboarding] complete-onboarding falhou:', await doneRes.text())
      }

      emitProfileUpdated()
      router.push('/dashboard')
    } catch (e: any) {
      setError(e.message || 'Erro inesperado. Tente novamente.')
      setSaving(false)
    }
  }

  return {
    step, setStep,
    form, setField, toggleJobType,
    prefilled,
    initLoading,
    saving, error,
    canAdvance, handleFinish,
  }
}
