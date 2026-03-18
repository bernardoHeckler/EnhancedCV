// ── constants/index.ts ───────────────────────────────────────────────────
// Dados estáticos de UI do dashboard.
// Separados do componente para facilitar edição sem risco de quebrar lógica.

import {
  History, LayoutGrid, Sparkles, User, Cpu,
  PlusCircle, BriefcaseBusiness, LayoutGridIcon,
  Lightbulb,
} from 'lucide-react'
import type { ComponentType } from 'react'

// ── Header nav links ──────────────────────────────────────────────────────
export const NAV_LINKS: Array<{
  href: string
  icon: ComponentType<{ className?: string }>
  label: string
}> = [
  { href: '/history',  icon: History,         label: 'Histórico'    },
  { href: '/kanban',   icon: LayoutGrid,       label: 'Candidaturas' },
  { href: '/analysis', icon: Sparkles,         label: 'Análise IA'   },
  { href: '/profile',  icon: User,             label: 'Perfil'       },
  { href: '/settings', icon: Cpu,              label: 'Modelos'      },
]

// ── CTA cards principais ──────────────────────────────────────────────────
// O campo `desc` pode ser sobrescrito dinamicamente em page.tsx
// quando `stats` está disponível (ex: seções preenchidas).
export type CtaCard = {
  href: string
  bgClass: string
  hoverBorderClass: string
  chevronClass: string
  icon: ComponentType<{ className?: string }>
  title: string
  desc: string
}

export const CTA_CARDS: CtaCard[] = [
  {
    href: '/generate',
    bgClass: 'bg-blue-600 group-hover:bg-blue-700',
    hoverBorderClass: 'hover:border-blue-300',
    chevronClass: 'group-hover:text-blue-400',
    icon: PlusCircle,
    title: 'Gerar novo CV',
    desc: 'Otimizado para a vaga',
  },
  {
    href: '/pro-profile',
    bgClass: 'bg-purple-600 group-hover:bg-purple-700',
    hoverBorderClass: 'hover:border-purple-300',
    chevronClass: 'group-hover:text-purple-400',
    icon: BriefcaseBusiness,
    title: 'Perfil Profissional',
    desc: 'Experiências, skills e mais.',  // sobrescrito em runtime se perfil incompleto
  },
  {
    href: '/kanban',
    bgClass: 'bg-green-600 group-hover:bg-green-700',
    hoverBorderClass: 'hover:border-green-300',
    chevronClass: 'group-hover:text-green-400',
    icon: LayoutGridIcon,
    title: 'Ver candidaturas',
    desc: 'Acompanhar o funil',
  },
]

// ── Cards de features de IA ───────────────────────────────────────────────
export const AI_FEATURE_CARDS = [
  {
    href: '/analysis',
    icon: Sparkles,
    iconBg: 'bg-green-50',
    iconColor: 'text-green-600',
    title: 'Análise de compatibilidade',
    desc: 'Veja seu % de match com a vaga antes de gerar o CV.',
  },
  {
    href: '/analysis?tab=suggestions',
    icon: Lightbulb,
    iconBg: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    title: 'Melhorar meu perfil',
    desc: 'IA aponta o que está fraco e o que adicionar.',
  },
]

// ── Cores por plataforma ──────────────────────────────────────────────────
export const PLATFORM_COLORS: Record<string, string> = {
  Gupy:            'bg-orange-100 text-orange-700',
  LinkedIn:        'bg-blue-100 text-blue-700',
  Indeed:          'bg-purple-100 text-purple-700',
  Catho:           'bg-green-100 text-green-700',
  Infojobs:        'bg-yellow-100 text-yellow-700',
  'Não informada': 'bg-gray-100 text-gray-600',
}
