'use client'
/**
 * frontend/src/components/QuickStart.tsx
 *
 * Substitui o /onboarding wizard chato.
 * Aparece no dashboard como um card "Primeiros passos" enquanto
 * o perfil não estiver completo. Mostra o que falta, com links
 * diretos para cada seção. Some quando tudo estiver preenchido.
 *
 * COMO ADICIONAR AO DASHBOARD:
 *   import QuickStart from '@/components/QuickStart'
 *   // No JSX do dashboard, antes dos stats:
 *   <QuickStart />
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { emitProfileUpdated } from '@/lib/profileEvents'
import {
  CheckCircle2, Circle, ChevronRight, X,
  User, Briefcase, Code2, GraduationCap,
  Target, Globe, Award, Sparkles
} from 'lucide-react'

type StepKey =
  | 'profile_info'
  | 'experiences'
  | 'skills'
  | 'education'
  | 'target_jobs'
  | 'languages'
  | 'certifications'

type Step = {
  key:      StepKey
  label:    string
  desc:     string
  icon:     React.ElementType
  href:     string
  apiTable: string
}

const STEPS: Step[] = [
  {
    key:      'profile_info',
    label:    'Informações pessoais',
    desc:     'Nome, cidade, contatos e links',
    icon:     User,
    href:     '/settings',
    apiTable: 'profiles',
  },
  {
    key:      'experiences',
    label:    'Experiências profissionais',
    desc:     'Empregos anteriores e atuais',
    icon:     Briefcase,
    href:     '/profile?tab=experiences',
    apiTable: 'experiences',
  },
  {
    key:      'skills',
    label:    'Habilidades',
    desc:     'Tecnologias, ferramentas e soft skills',
    icon:     Code2,
    href:     '/profile?tab=skills',
    apiTable: 'skills',
  },
  {
    key:      'education',
    label:    'Formação acadêmica',
    desc:     'Graduação, cursos e certificações',
    icon:     GraduationCap,
    href:     '/profile?tab=education',
    apiTable: 'education',
  },
  {
    key:      'target_jobs',
    label:    'Vagas alvo',
    desc:     'Cargos e áreas que você busca',
    icon:     Target,
    href:     '/profile?tab=target_jobs',
    apiTable: 'target_jobs',
  },
  {
    key:      'languages',
    label:    'Idiomas',
    desc:     'Português, inglês, espanhol...',
    icon:     Globe,
    href:     '/profile?tab=languages',
    apiTable: 'languages',
  },
  {
    key:      'certifications',
    label:    'Certificações',
    desc:     'AWS, Google, cursos online...',
    icon:     Award,
    href:     '/profile?tab=certifications',
    apiTable: 'certifications',
  },
]

type CompletionMap = Record<StepKey, boolean>

export default function QuickStart() {
  const router   = useRouter()
  const [completion,   setCompletion]   = useState<CompletionMap | null>(null)
  const [dismissed,    setDismissed]    = useState(false)
  const [completing,   setCompleting]   = useState(false)
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    checkCompletion()
  }, [])

  async function checkCompletion() {
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      const token = session.access_token
      const api   = process.env.NEXT_PUBLIC_API_URL

      // Busca perfil e missing sections em paralelo
      const [profileRes, missingRes] = await Promise.all([
        fetch(`${api}/profile/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
        fetch(`${api}/analysis/profile-missing-sections`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }),
      ])

      // Se onboarding já está concluído, não mostra o card
      if (profileRes.ok) {
        const profile = await profileRes.json()
        if (profile.onboarding_done) { setDismissed(true); setLoading(false); return }
      }

      if (missingRes.ok) {
        const { data } = await missingRes.json()
        const missingKeys = (data.missing_sections || []).map((s: any) => s.section) as StepKey[]

        // profile_info: considera completo se perfil tem nome e cidade
        if (profileRes.ok) {
          const profile = await profileRes.clone().json().catch(() => ({}))
          const profileInfoDone = !!(profile.full_name && profile.city)
          const map: CompletionMap = {} as CompletionMap
          for (const step of STEPS) {
            if (step.key === 'profile_info') {
              map[step.key] = profileInfoDone
            } else {
              map[step.key] = !missingKeys.includes(step.key)
            }
          }
          setCompletion(map)
        }
      }
    } catch (e) {
      console.error('[QuickStart]', e)
    } finally {
      setLoading(false)
    }
  }

  async function handleDismiss() {
    // Marca onboarding como concluído no backend
    try {
      setCompleting(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/me/complete-onboarding`, {
        method:  'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      })
      emitProfileUpdated()
    } finally {
      setCompleting(false)
      setDismissed(true)
    }
  }

  if (dismissed || loading) return null
  if (!completion) return null

  const steps       = STEPS
  const doneCount   = steps.filter(s => completion[s.key]).length
  const totalCount  = steps.length
  const allDone     = doneCount === totalCount
  const pct         = Math.round((doneCount / totalCount) * 100)

  // Se tudo preenchido, mostra card de parabéns por 1 render e some
  if (allDone) {
    return (
      <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 text-green-600" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-green-800">Perfil completo!</p>
          <p className="text-green-600 text-sm">Seu perfil está pronto para gerar CVs personalizados.</p>
        </div>
        <button onClick={handleDismiss} disabled={completing}
          className="text-xs text-green-600 hover:text-green-800 font-medium border border-green-300 rounded-lg px-3 py-1.5 transition-colors">
          {completing ? 'Salvando...' : 'Concluir'}
        </button>
      </div>
    )
  }

  const remaining = steps.filter(s => !completion[s.key])

  return (
    <div className="mb-6 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-blue-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">Primeiros passos</p>
            <p className="text-gray-500 text-xs">{doneCount} de {totalCount} concluídos</p>
          </div>
        </div>
        <button onClick={handleDismiss} disabled={completing}
          className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-white/60"
          title="Fechar e não mostrar mais">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-5 pt-3 pb-1">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500">Progresso do perfil</span>
          <span className="text-xs font-bold text-blue-700">{pct}%</span>
        </div>
        <div className="h-2 bg-white rounded-full overflow-hidden border border-blue-100">
          <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Steps — mostra só os que faltam (máx 4 visíveis) */}
      <div className="px-5 py-3 space-y-1.5">
        {remaining.slice(0, 4).map(step => {
          const done = completion[step.key]
          const Icon = step.icon
          return (
            <button key={step.key}
              onClick={() => router.push(step.href)}
              className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/70 transition-all group text-left">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors
                ${done ? 'bg-green-100' : 'bg-white border-2 border-gray-200 group-hover:border-blue-400'}`}>
                {done
                  ? <CheckCircle2 className="w-4 h-4 text-green-600" />
                  : <Icon className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-500" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${done ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {step.label}
                </p>
                {!done && <p className="text-xs text-gray-400 truncate">{step.desc}</p>}
              </div>
              {!done && <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-400 shrink-0 transition-colors" />}
            </button>
          )
        })}

        {remaining.length > 4 && (
          <p className="text-xs text-gray-400 text-center pt-1">
            + {remaining.length - 4} item{remaining.length - 4 > 1 ? 's' : ''} restante{remaining.length - 4 > 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  )
}
