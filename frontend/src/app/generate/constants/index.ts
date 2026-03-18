// ── constants/index.ts ────────────────────────────────────────────────────
// Dados estáticos de UI do wizard /generate.

export const PLATFORMS = [
  'LinkedIn', 'Gupy', 'Indeed', 'Catho', 'Infojobs', 'Outro',
]

// Configuração dos cards de fonte (step "source").
// `requiresProfile` controla qual card fica desabilitado sem perfil preenchido.
export type SourceCardConfig = {
  id: 'profile' | 'pdf' | 'both'
  title: string
  desc: string
  badge?: string
  badgeColor?: string
  activeColor: string        // cor do ícone quando selecionado
  checkColor: string         // cor do checkmark quando selecionado
  requiresProfile: boolean
}

export const SOURCE_CARDS: SourceCardConfig[] = [
  {
    id: 'profile',
    title: 'Meu Perfil Profissional',
    desc: 'Usa experiências, skills, projetos e certificações cadastradas.',
    activeColor: 'bg-blue-600',
    checkColor: 'text-blue-600',
    requiresProfile: true,
  },
  {
    id: 'pdf',
    title: 'Upload de PDF',
    desc: 'Envie seu currículo atual em PDF.',
    activeColor: 'bg-blue-600',
    checkColor: 'text-blue-600',
    requiresProfile: false,
  },
  {
    id: 'both',
    title: 'Perfil + PDF',
    desc: 'Combina os dois para o resultado mais completo.',
    badge: 'Recomendado',
    badgeColor: 'bg-purple-100 text-purple-700 border-purple-200',
    activeColor: 'bg-purple-600',
    checkColor: 'text-purple-600',
    requiresProfile: true,
  },
]
