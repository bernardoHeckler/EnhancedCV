'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { emitProfileUpdated } from '@/lib/profileEvents'
import {
  User, MapPin, Briefcase, Link as LinkIcon,
  Plus, Trash2, Loader2, ChevronRight, ChevronLeft,
  FileText, CheckCircle2, Sparkles, AlertCircle,
} from 'lucide-react'

const JOB_TYPES = ['Estágio', 'CLT', 'PJ', 'Freelance', 'Remoto', 'Híbrido', 'Presencial']

const STATES_BR = [
  'AC','AL','AM','AP','BA','CE','DF','ES','GO','MA',
  'MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN',
  'RO','RR','RS','SC','SE','SP','TO',
]

type LinkItem = { label: string; url: string }

type FormData = {
  full_name:     string
  phone:         string
  city:          string
  state:         string
  country:       string
  job_type:      string[]
  linkedin_url:  string
  github_url:    string
  portfolio_url: string
  blog_url:      string
  instagram_url: string
  other_links:   LinkItem[]
}

const EMPTY: FormData = {
  full_name: '', phone: '', city: '', state: '', country: 'Brasil',
  job_type: [],
  linkedin_url: '', github_url: '', portfolio_url: '',
  blog_url: '', instagram_url: '', other_links: [],
}

const STEPS = [
  { id: 1, title: 'Identificação', icon: User,     desc: 'Nome e contato'      },
  { id: 2, title: 'Localização',   icon: MapPin,    desc: 'Onde você mora'       },
  { id: 3, title: 'Tipo de vaga',  icon: Briefcase, desc: 'O que está buscando' },
  { id: 4, title: 'Links',         icon: LinkIcon,  desc: 'Perfis profissionais' },
]

type PrefilledKeys = Set<keyof FormData>

// ── Input padrão ──────────────────────────────────────────────────────────────
function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white
        text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2
        focus:ring-blue-500/30 focus:border-blue-500 transition-all ${props.className ?? ''}`}
    />
  )
}

// ── Badge "Auto" ───────────────────────────────────────────────────────────────
function AutoBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-50
      border border-blue-200 text-blue-600 text-[10px] font-medium leading-none">
      <Sparkles className="w-2.5 h-2.5" /> Auto
    </span>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function OnboardingPage() {
  const router = useRouter()

  const [step,          setStep]          = useState(1)
  const [form,          setForm]          = useState<FormData>(EMPTY)
  const [prefilled,     setPrefilled]     = useState<PrefilledKeys>(new Set())
  const [initLoading,   setInitLoading]   = useState(true)
  const [saving,        setSaving]        = useState(false)
  const [error,         setError]         = useState('')

  // ── Carrega perfil existente ─────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { router.replace('/auth'); return }

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/profile/me`,
          { headers: { Authorization: `Bearer ${session.access_token}` }, cache: 'no-store' }
        )

        // Perfil não existe ainda (usuário novo sem trigger) — prossegue normalmente
        if (res.status === 404) { setInitLoading(false); return }

        if (!res.ok) { setInitLoading(false); return }

        const profile = await res.json()

        // Já completou onboarding → vai pro dashboard
        if (profile.onboarding_done) { router.replace('/dashboard'); return }

        // Pré-preenche com dados que vieram do OAuth
        const keys: PrefilledKeys = new Set()
        const merged: FormData    = { ...EMPTY }

        const textFields: (keyof FormData)[] = [
          'full_name','phone','city','state','country',
          'linkedin_url','github_url','portfolio_url','blog_url','instagram_url',
        ]
        for (const f of textFields) {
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

  // ── Helpers ───────────────────────────────────────────────────────────────
  function setField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function toggleJobType(t: string) {
    setField('job_type', form.job_type.includes(t)
      ? form.job_type.filter(x => x !== t)
      : [...form.job_type, t])
  }

  function canAdvance() {
    if (step === 1) return form.full_name.trim().length >= 2
    if (step === 3) return form.job_type.length > 0
    return true
  }

  // ── Salvar ────────────────────────────────────────────────────────────────
  async function handleFinish() {
    if (!canAdvance()) return
    setSaving(true)
    setError('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Sessão expirada. Faça login novamente.')

      const token = session.access_token
      const api   = process.env.NEXT_PUBLIC_API_URL

      // PUT /profile/me — agora usa upsert no backend, nunca falha por linha inexistente
      const saveRes = await fetch(`${api}/profile/me`, {
        method:  'PUT',
        headers: {
          Authorization:  `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      if (!saveRes.ok) {
        const body = await saveRes.json().catch(() => ({}))
        throw new Error(body.detail || `Erro ${saveRes.status} ao salvar perfil.`)
      }

      // Marca onboarding como concluído
      const doneRes = await fetch(`${api}/profile/me/complete-onboarding`, {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!doneRes.ok) {
        // Não é crítico — loga mas prossegue
        console.warn('[Onboarding] complete-onboarding falhou:', await doneRes.text())
      }

      emitProfileUpdated()
      router.push('/dashboard')
    } catch (e: any) {
      setError(e.message || 'Erro inesperado. Tente novamente.')
      setSaving(false)
    }
  }

  // ── Loading inicial ───────────────────────────────────────────────────────
  if (initLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          <p className="text-sm text-gray-400">Carregando seu perfil...</p>
        </div>
      </div>
    )
  }

  const prefilledCount = prefilled.size

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg">EnhancedCV</span>
        </div>

        {/* Badge pré-preenchido */}
        {prefilledCount > 0 && step === 1 && (
          <div className="flex items-start gap-2.5 mb-6 px-4 py-3 bg-blue-50 border border-blue-200 rounded-xl">
            <Sparkles className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-700">
              Pré-preenchemos <strong>{prefilledCount} campo{prefilledCount > 1 ? 's' : ''}</strong> com
              os dados da sua conta. Confirme ou ajuste antes de continuar.
            </p>
          </div>
        )}

        {/* Stepper */}
        <div className="flex items-center justify-center mb-8">
          {STEPS.map((s, i) => {
            const done    = step > s.id
            const current = step === s.id
            const Icon    = s.icon
            return (
              <div key={s.id} className="flex items-center">
                <div className="flex flex-col items-center mx-2">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all
                    ${done    ? 'bg-blue-600 border-blue-600' :
                      current ? 'bg-white border-blue-600'   :
                                'bg-white border-gray-200'}`}>
                    {done
                      ? <CheckCircle2 className="w-4 h-4 text-white" />
                      : <Icon className={`w-4 h-4 ${current ? 'text-blue-600' : 'text-gray-300'}`} />
                    }
                  </div>
                  <span className={`text-xs mt-1 font-medium hidden sm:block
                    ${current ? 'text-blue-600' : done ? 'text-gray-500' : 'text-gray-300'}`}>
                    {s.title}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="w-12 h-[2px] mx-1 relative">
                    <div className="absolute inset-0 bg-gray-200 rounded-full" />
                    <div className={`absolute inset-0 bg-blue-600 rounded-full transition-all
                      ${step > s.id ? 'w-full' : 'w-0'}`} />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          {/* Erro */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ── Step 1 ── */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-gray-900">Identificação</h2>
                <p className="text-sm text-gray-500 mt-1">Esses dados aparecem no cabeçalho do seu currículo.</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  Nome completo <span className="text-red-500">*</span>
                  {prefilled.has('full_name') && <AutoBadge />}
                </label>
                <Input placeholder="Ex: Maria Silva" value={form.full_name}
                  onChange={e => setField('full_name', e.target.value)}
                  autoFocus={!prefilled.has('full_name')} />
                {form.full_name.length > 0 && form.full_name.trim().length < 2 && (
                  <p className="text-xs text-red-500 mt-1">Nome muito curto.</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone / WhatsApp</label>
                <Input placeholder="Ex: +55 11 99999-9999" value={form.phone}
                  onChange={e => setField('phone', e.target.value)} />
              </div>
            </div>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-gray-900">Localização</h2>
                <p className="text-sm text-gray-500 mt-1">Usado no cabeçalho do CV e para filtros de vaga.</p>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                  Cidade {prefilled.has('city') && <AutoBadge />}
                </label>
                <Input placeholder="Ex: São Paulo" value={form.city}
                  onChange={e => setField('city', e.target.value)} autoFocus />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
                  <select value={form.state} onChange={e => setField('state', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white text-gray-900
                      focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all">
                    <option value="">Selecione</option>
                    {STATES_BR.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">País</label>
                  <Input placeholder="Brasil" value={form.country}
                    onChange={e => setField('country', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3 ── */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-gray-900">Tipo de vaga</h2>
                <p className="text-sm text-gray-500 mt-1">Selecione todos que se aplicam. Ajuda a IA a adaptar o tom do CV.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {JOB_TYPES.map(t => (
                  <button key={t} type="button" onClick={() => toggleJobType(t)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all active:scale-95
                      ${form.job_type.includes(t)
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:text-blue-600'}`}>
                    {t}
                  </button>
                ))}
              </div>
              {form.job_type.length === 0 && (
                <p className="text-xs text-red-500">Selecione pelo menos um tipo.</p>
              )}
            </div>
          )}

          {/* ── Step 4 ── */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="mb-2">
                <h2 className="text-xl font-bold text-gray-900">Links profissionais</h2>
                <p className="text-sm text-gray-500 mt-1">Aparecem automaticamente no CV. Tudo opcional.</p>
              </div>
              {([
                { field: 'linkedin_url',  label: 'LinkedIn',  ph: 'https://linkedin.com/in/usuario' },
                { field: 'github_url',    label: 'GitHub',    ph: 'https://github.com/usuario'      },
                { field: 'portfolio_url', label: 'Portfólio', ph: 'https://seu-portfolio.com'       },
                { field: 'blog_url',      label: 'Blog',      ph: 'https://seu-blog.com'            },
              ] as const).map(({ field, label, ph }) => (
                <div key={field}>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                    {label} {prefilled.has(field) && <AutoBadge />}
                  </label>
                  <Input placeholder={ph} value={(form as any)[field]}
                    onChange={e => setField(field as keyof FormData, e.target.value)} />
                </div>
              ))}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Outros links</label>
                  <button type="button" onClick={() => setField('other_links', [...form.other_links, { label: '', url: '' }])}
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium">
                    <Plus className="w-3 h-3" /> Adicionar
                  </button>
                </div>
                {form.other_links.map((lnk, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <Input className="!w-28" placeholder="Label" value={lnk.label}
                      onChange={e => {
                        const l = [...form.other_links]; l[i] = {...l[i], label: e.target.value}
                        setField('other_links', l)
                      }} />
                    <Input placeholder="https://..." value={lnk.url}
                      onChange={e => {
                        const l = [...form.other_links]; l[i] = {...l[i], url: e.target.value}
                        setField('other_links', l)
                      }} />
                    <button type="button"
                      onClick={() => setField('other_links', form.other_links.filter((_, idx) => idx !== i))}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Navegação ── */}
          <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
            <button type="button" disabled={step === 1} onClick={() => setStep(s => s - 1)}
              className="flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600
                hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all">
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>

            <span className="text-xs text-gray-400 font-medium tabular-nums">{step} / {STEPS.length}</span>

            {step < STEPS.length ? (
              <button type="button" disabled={!canAdvance()} onClick={() => setStep(s => s + 1)}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
                  disabled:opacity-40 disabled:pointer-events-none transition-all shadow-sm">
                Próximo <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="button" disabled={saving || !canAdvance()} onClick={handleFinish}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold
                  disabled:opacity-60 disabled:pointer-events-none transition-all shadow-sm">
                {saving
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Salvando...</>
                  : <><CheckCircle2 className="w-4 h-4" /> Concluir</>}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Você pode editar tudo isso depois em{' '}
          <span className="text-blue-500 cursor-pointer" onClick={() => router.push('/settings')}>Configurações</span>.
        </p>
      </div>
    </div>
  )
}
