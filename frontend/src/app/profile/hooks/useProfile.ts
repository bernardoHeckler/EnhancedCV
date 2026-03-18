'use client'

// ── hooks/useProfile.ts ───────────────────────────────────────────────────
// Hook central da rota /profile.
// Gerencia:
//   - Estado do formulário como objeto único (ProfileForm)
//   - Carregamento dos dados do perfil
//   - Salvar perfil via PUT
//   - Upload de avatar via Supabase Storage
//   - Helpers de jobType e otherLinks

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { INITIAL_FORM, type ProfileForm, type OtherLink } from '../types'

export function useProfile() {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [form,          setForm]          = useState<ProfileForm>(INITIAL_FORM)
  const [avatarUrl,     setAvatarUrl]     = useState('')
  const [avatarPreview, setAvatarPreview] = useState('')

  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)
  const [uploading, setUploading] = useState(false)
  const [saved,     setSaved]     = useState(false)
  const [error,     setError]     = useState('')

  // ── Auth helper ───────────────────────────────────────────────────────
  async function getSession() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    return session
  }

  // ── Carregamento inicial ──────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const session = await getSession()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        })
        if (!res.ok) throw new Error('Erro ao carregar perfil')
        const response = await res.json()
        const p = response.data || response

        setForm({
          fullName:     p.full_name       || '',
          phone:        p.phone           || '',
          city:         p.city            || '',
          stateVal:     p.state           || '',
          country:      p.country         || 'Brasil',
          jobType:      p.job_type        || [],
          linkedinUrl:  p.linkedin_url    || '',
          githubUrl:    p.github_url      || '',
          portfolioUrl: p.portfolio_url   || '',
          blogUrl:      p.blog_url        || '',
          otherLinks:   p.other_links     || [],
        })

        if (p.avatar_url) {
          setAvatarUrl(p.avatar_url)
          setAvatarPreview(p.avatar_url)
        }
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Update genérico de campo do form ─────────────────────────────────
  function setField<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  // ── Toggle de tipo de vaga ────────────────────────────────────────────
  function toggleJobType(t: string) {
    setField('jobType', form.jobType.includes(t)
      ? form.jobType.filter(x => x !== t)
      : [...form.jobType, t]
    )
  }

  // ── Helpers de outros links ───────────────────────────────────────────
  function addOtherLink() {
    setField('otherLinks', [...form.otherLinks, { label: '', url: '' }])
  }

  function removeOtherLink(i: number) {
    setField('otherLinks', form.otherLinks.filter((_, idx) => idx !== i))
  }

  function updateOtherLink(i: number, field: keyof OtherLink, val: string) {
    setField('otherLinks', form.otherLinks.map((l, idx) =>
      idx === i ? { ...l, [field]: val } : l
    ))
  }

  // ── Upload de avatar ──────────────────────────────────────────────────
  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('Foto muito grande. Máximo: 2MB.'); return }

    setUploading(true); setError('')
    try {
      const session = await getSession()
      const ext  = file.name.split('.').pop() || 'jpg'
      const path = `${session.user.id}/avatar.${ext}`

      setAvatarPreview(URL.createObjectURL(file))

      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })

      if (upErr) {
        setAvatarPreview(avatarUrl)
        if (upErr.message.includes('bucket')) {
          throw new Error(
            'Bucket de avatars não encontrado.\nSolução: Supabase → Storage → "New bucket" → nome: "avatars" → Public → Create.'
          )
        }
        throw upErr
      }

      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
      const urlWithBust = `${publicUrl}?t=${Date.now()}`
      setAvatarUrl(publicUrl)
      setAvatarPreview(urlWithBust)

      // Persiste a URL do avatar no backend
      const saveRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me/avatar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ avatar_url: publicUrl }),
      })
      if (!saveRes.ok) throw new Error((await saveRes.json()).detail || 'Erro ao salvar URL da foto')
    } catch (e: any) {
      setError(e.message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  // ── Salvar perfil ─────────────────────────────────────────────────────
  async function handleSave() {
    setSaving(true); setError(''); setSaved(false)
    try {
      const session = await getSession()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          full_name:     form.fullName     || undefined,
          phone:         form.phone        || undefined,
          city:          form.city         || undefined,
          state:         form.stateVal     || undefined,
          country:       form.country      || undefined,
          job_type:      form.jobType.length ? form.jobType : undefined,
          linkedin_url:  form.linkedinUrl  || undefined,
          github_url:    form.githubUrl    || undefined,
          portfolio_url: form.portfolioUrl || undefined,
          blog_url:      form.blogUrl      || undefined,
          other_links:   form.otherLinks.filter(l => l.label && l.url),
          avatar_url:    avatarUrl         || undefined,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).detail || 'Erro ao salvar')
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return {
    form, setField,
    avatarUrl, avatarPreview,
    loading, saving, uploading, saved, error,
    fileRef,
    toggleJobType,
    addOtherLink, removeOtherLink, updateOtherLink,
    handleAvatarChange, handleSave,
  }
}
