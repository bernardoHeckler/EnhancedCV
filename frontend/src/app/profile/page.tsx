'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import {
  ChevronLeft, User, Camera, Save, Loader2, AlertCircle,
  CheckCircle2, Plus, X, Globe, Linkedin, Github, FileText
} from 'lucide-react'

const JOB_TYPES = ['CLT', 'PJ', 'Freelance', 'Estágio', 'Trainee', 'Remoto', 'Híbrido', 'Presencial']
const STATES_BR = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT',
                   'PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']

type OtherLink = { label: string; url: string }

// ── Skeleton ──────────────────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5 animate-pulse">
      {/* Avatar */}
      <div className="card flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl bg-gray-200 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-gray-200 rounded w-40" />
          <div className="h-3 bg-gray-100 rounded w-28" />
          <div className="h-3 bg-gray-100 rounded w-52" />
        </div>
      </div>
      {/* Dados pessoais */}
      <div className="card space-y-4">
        <div className="h-4 bg-gray-200 rounded w-32" />
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3 bg-gray-100 rounded w-24" />
            <div className="h-10 bg-gray-100 rounded-xl" />
          </div>
        ))}
      </div>
      {/* Tipo de vaga */}
      <div className="card space-y-3">
        <div className="h-4 bg-gray-200 rounded w-40" />
        <div className="flex flex-wrap gap-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-8 w-16 bg-gray-100 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const router  = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [loading,       setLoading]       = useState(true)
  const [saving,        setSaving]        = useState(false)
  const [uploading,     setUploading]     = useState(false)
  const [saved,         setSaved]         = useState(false)
  const [error,         setError]         = useState('')

  const [fullName,      setFullName]      = useState('')
  const [phone,         setPhone]         = useState('')
  const [city,          setCity]          = useState('')
  const [stateVal,      setStateVal]      = useState('')
  const [country,       setCountry]       = useState('Brasil')
  const [jobType,       setJobType]       = useState<string[]>([])
  const [linkedinUrl,   setLinkedinUrl]   = useState('')
  const [githubUrl,     setGithubUrl]     = useState('')
  const [portfolioUrl,  setPortfolioUrl]  = useState('')
  const [blogUrl,       setBlogUrl]       = useState('')
  const [otherLinks,    setOtherLinks]    = useState<OtherLink[]>([])
  const [avatarUrl,     setAvatarUrl]     = useState('')
  const [avatarPreview, setAvatarPreview] = useState('')

  async function getSession() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    return session
  }

  useEffect(() => {
    async function load() {
      try {
        const session = await getSession()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` }
        })
        if (!res.ok) throw new Error('Erro ao carregar perfil')
        const response = await res.json()
        const p = response.data || response

        setFullName(p.full_name       || '')
        setPhone(p.phone              || '')
        setCity(p.city                || '')
        setStateVal(p.state           || '')
        setCountry(p.country          || 'Brasil')
        setJobType(p.job_type         || [])
        setLinkedinUrl(p.linkedin_url   || '')
        setGithubUrl(p.github_url       || '')
        setPortfolioUrl(p.portfolio_url || '')
        setBlogUrl(p.blog_url           || '')
        setOtherLinks(p.other_links     || [])
        if (p.avatar_url) { setAvatarUrl(p.avatar_url); setAvatarPreview(p.avatar_url) }
      } catch (e: any) { setError(e.message) }
      finally { setLoading(false) }
    }
    load()
  }, [])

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
        .from('avatars').upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })
      if (upErr) {
        setAvatarPreview(avatarUrl)
        if (upErr.message.includes('bucket')) throw new Error(
          'Bucket de avatars não encontrado.\nSolução: Supabase → Storage → "New bucket" → nome: "avatars" → Public → Create.'
        )
        throw upErr
      }
      const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
      const urlWithBust = `${publicUrl}?t=${Date.now()}`
      setAvatarUrl(publicUrl); setAvatarPreview(urlWithBust)
      const saveRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me/avatar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ avatar_url: publicUrl }),
      })
      if (!saveRes.ok) throw new Error((await saveRes.json()).detail || 'Erro ao salvar URL da foto')
    } catch (e: any) { setError(e.message) }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = '' }
  }

  async function handleSave() {
    setSaving(true); setError(''); setSaved(false)
    try {
      const session = await getSession()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          full_name:     fullName     || undefined,
          phone:         phone        || undefined,
          city:          city         || undefined,
          state:         stateVal     || undefined,
          country:       country      || undefined,
          job_type:      jobType.length ? jobType : undefined,
          linkedin_url:  linkedinUrl  || undefined,
          github_url:    githubUrl    || undefined,
          portfolio_url: portfolioUrl || undefined,
          blog_url:      blogUrl      || undefined,
          other_links:   otherLinks.filter(l => l.label && l.url),
          avatar_url:    avatarUrl    || undefined,
        }),
      })
      if (!res.ok) throw new Error((await res.json()).detail || 'Erro ao salvar')
      setSaved(true); setTimeout(() => setSaved(false), 3000)
    } catch (e: any) { setError(e.message) }
    finally { setSaving(false) }
  }

  function toggleJobType(t: string) {
    setJobType(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }
  function addOtherLink()    { setOtherLinks(prev => [...prev, { label: '', url: '' }]) }
  function removeOtherLink(i: number) { setOtherLinks(prev => prev.filter((_, idx) => idx !== i)) }
  function updateOtherLink(i: number, field: 'label' | 'url', val: string) {
    setOtherLinks(prev => prev.map((l, idx) => idx === i ? { ...l, [field]: val } : l))
  }

  const initials = fullName.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()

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
            <span className="text-sm text-white">Meu Perfil</span>
          </Link>
          <Link href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all text-blue-100 hover:text-white hover:bg-blue-500">
            <ChevronLeft className="w-5 h-5" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      {/* Skeleton enquanto carrega */}
      {loading ? <ProfileSkeleton /> : (
        <main className="max-w-3xl mx-auto px-4 py-6 sm:py-8 space-y-5">

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm whitespace-pre-line">{error}</p>
            </div>
          )}

          {/* ── Avatar ── */}
          <div className="card flex items-center gap-4 sm:gap-6">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-blue-100 flex items-center justify-center border-2 border-blue-200">
                {avatarPreview
                  ? <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                  : <span className="text-xl sm:text-2xl font-bold text-blue-600">
                      {initials || <User className="w-7 h-7 text-blue-400" />}
                    </span>
                }
              </div>
              <button onClick={() => fileRef.current?.click()} disabled={uploading}
                className="absolute -bottom-2 -right-2 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 transition-colors disabled:opacity-60">
                {uploading
                  ? <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                  : <Camera className="w-3.5 h-3.5 text-white" />}
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp"
                className="hidden" onChange={handleAvatarChange} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 truncate">{fullName || 'Seu nome'}</p>
              <p className="text-sm text-gray-500 mt-0.5 truncate">
                {city && stateVal ? `${city}, ${stateVal}` : 'Localização não definida'}
              </p>
              <p className="text-xs text-gray-400 mt-1.5 hidden sm:block">
                {uploading ? 'Fazendo upload...' : 'PNG, JPG, WEBP · Máx 2MB'}
              </p>
            </div>
          </div>

          {/* ── Dados pessoais ── */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-800">Dados pessoais</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Nome completo</label>
                <input className="input-field" value={fullName}
                  onChange={e => setFullName(e.target.value)} placeholder="Seu nome completo" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Telefone</label>
                <input className="input-field" value={phone}
                  onChange={e => setPhone(e.target.value)} placeholder="+55 54 99999-9999" />
              </div>
            </div>

            {/* Localização — 1 col mobile, 3 col desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Cidade</label>
                <input className="input-field" value={city}
                  onChange={e => setCity(e.target.value)} placeholder="Ex: Passo Fundo" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Estado</label>
                <select className="input-field" value={stateVal} onChange={e => setStateVal(e.target.value)}>
                  <option value="">Selecione...</option>
                  {STATES_BR.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">País</label>
                <input className="input-field" value={country}
                  onChange={e => setCountry(e.target.value)} placeholder="Brasil" />
              </div>
            </div>
          </div>

          {/* ── Tipo de vaga ── */}
          <div className="card space-y-3">
            <h2 className="font-semibold text-gray-800">Tipos de vaga buscados</h2>
            <div className="flex flex-wrap gap-2">
              {JOB_TYPES.map(t => (
                <button key={t} onClick={() => toggleJobType(t)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-all ${
                    jobType.includes(t)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                  }`}>{t}</button>
              ))}
            </div>
          </div>

          {/* ── Links profissionais ── */}
          <div className="card space-y-4">
            <h2 className="font-semibold text-gray-800">Links profissionais</h2>
            {[
              { label: 'LinkedIn',  icon: <Linkedin className="w-3.5 h-3.5 text-blue-600" />,   val: linkedinUrl,  set: setLinkedinUrl,  ph: 'https://linkedin.com/in/seu-usuario' },
              { label: 'GitHub',    icon: <Github   className="w-3.5 h-3.5 text-gray-700" />,   val: githubUrl,    set: setGithubUrl,    ph: 'https://github.com/seu-usuario' },
              { label: 'Portfólio', icon: <Globe    className="w-3.5 h-3.5 text-purple-500" />, val: portfolioUrl, set: setPortfolioUrl, ph: 'https://seu-portfolio.com' },
              { label: 'Blog',      icon: <Globe    className="w-3.5 h-3.5 text-green-500" />,  val: blogUrl,      set: setBlogUrl,      ph: 'https://seu-blog.com' },
            ].map(({ label, icon, val, set, ph }) => (
              <div key={label}>
                <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1.5 block">
                  {icon} {label}
                </label>
                <input className="input-field" value={val}
                  onChange={e => set(e.target.value)} placeholder={ph} />
              </div>
            ))}

            {/* Outros links */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">Outros links</label>
                <button onClick={addOtherLink}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                  <Plus className="w-3 h-3" /> Adicionar
                </button>
              </div>
              {otherLinks.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input-field w-24 sm:w-28 text-sm flex-shrink-0" placeholder="Label"
                    value={l.label} onChange={e => updateOtherLink(i, 'label', e.target.value)} />
                  <input className="input-field flex-1 text-sm min-w-0" placeholder="https://..."
                    value={l.url} onChange={e => updateOtherLink(i, 'url', e.target.value)} />
                  <button onClick={() => removeOtherLink(i)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ── Salvar ── */}
          <button onClick={handleSave} disabled={saving}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-sm sm:text-base">
            {saving  ? <><Loader2      className="w-4 h-4 animate-spin" /> Salvando...</>
             : saved ? <><CheckCircle2 className="w-4 h-4" /> Salvo com sucesso!</>
             :          <><Save        className="w-4 h-4" /> Salvar alterações</>}
          </button>

        </main>
      )}
    </div>
  )
}
