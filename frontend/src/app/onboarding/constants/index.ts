// ── constants/index.ts ────────────────────────────────────────────────────
// Dados estáticos do wizard /onboarding.

import { User, MapPin, Briefcase, Link as LinkIcon } from 'lucide-react'
import type { ComponentType } from 'react'

export type StepConfig = {
  id:    number
  title: string
  icon:  ComponentType<{ className?: string }>
  desc:  string
}

export const STEPS: StepConfig[] = [
  { id: 1, title: 'Identificação', icon: User,     desc: 'Nome e contato'       },
  { id: 2, title: 'Localização',   icon: MapPin,    desc: 'Onde você mora'        },
  { id: 3, title: 'Tipo de vaga',  icon: Briefcase, desc: 'O que está buscando'  },
  { id: 4, title: 'Links',         icon: LinkIcon,  desc: 'Perfis profissionais'  },
]

export const JOB_TYPES = [
  'Estágio', 'CLT', 'PJ', 'Freelance', 'Remoto', 'Híbrido', 'Presencial',
]

export const STATES_BR = [
  'AC','AL','AM','AP','BA','CE','DF','ES','GO','MA',
  'MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN',
  'RO','RR','RS','SC','SE','SP','TO',
]

// Configuração dos campos de link fixos no step 4
export type LinkFieldConfig = {
  field: 'linkedin_url' | 'github_url' | 'portfolio_url' | 'blog_url'
  label: string
  placeholder: string
}

export const LINK_FIELDS: LinkFieldConfig[] = [
  { field: 'linkedin_url',  label: 'LinkedIn',  placeholder: 'https://linkedin.com/in/usuario' },
  { field: 'github_url',    label: 'GitHub',    placeholder: 'https://github.com/usuario'      },
  { field: 'portfolio_url', label: 'Portfólio', placeholder: 'https://seu-portfolio.com'       },
  { field: 'blog_url',      label: 'Blog',      placeholder: 'https://seu-blog.com'            },
]
