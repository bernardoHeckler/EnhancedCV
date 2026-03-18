// ── constants/index.ts ────────────────────────────────────────────────────
// Configuração dos campos de links profissionais.
// Separada em constante para evitar JSX inline repetitivo e facilitar
// adicionar novos links sem modificar o componente.

import { Linkedin, Github, Globe } from 'lucide-react'
import type { ComponentType } from 'react'
import type { ProfileForm } from '../types'

export type LinkFieldConfig = {
  label:      string
  key:        keyof ProfileForm
  icon:       ComponentType<{ className?: string }>
  iconClass:  string
  placeholder: string
}

export const LINK_FIELDS: LinkFieldConfig[] = [
  {
    label:       'LinkedIn',
    key:         'linkedinUrl',
    icon:        Linkedin,
    iconClass:   'text-blue-600',
    placeholder: 'https://linkedin.com/in/seu-usuario',
  },
  {
    label:       'GitHub',
    key:         'githubUrl',
    icon:        Github,
    iconClass:   'text-gray-700',
    placeholder: 'https://github.com/seu-usuario',
  },
  {
    label:       'Portfólio',
    key:         'portfolioUrl',
    icon:        Globe,
    iconClass:   'text-purple-500',
    placeholder: 'https://seu-portfolio.com',
  },
  {
    label:       'Blog',
    key:         'blogUrl',
    icon:        Globe,
    iconClass:   'text-green-500',
    placeholder: 'https://seu-blog.com',
  },
]
