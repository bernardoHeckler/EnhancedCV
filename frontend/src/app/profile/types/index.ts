// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados + constantes de UI da rota /profile.

export type OtherLink = { label: string; url: string }

// Shape do formulário — objeto único em vez de ~10 useState separados.
// ⚙️  Por que um objeto e não useState por campo?
// Campos relacionados que são salvos juntos devem viver juntos.
// Um objeto evita 10 setState individuais e facilita reset/load do perfil.
export type ProfileForm = {
  fullName:     string
  phone:        string
  city:         string
  stateVal:     string
  country:      string
  jobType:      string[]
  linkedinUrl:  string
  githubUrl:    string
  portfolioUrl: string
  blogUrl:      string
  otherLinks:   OtherLink[]
}

export const INITIAL_FORM: ProfileForm = {
  fullName:     '',
  phone:        '',
  city:         '',
  stateVal:     '',
  country:      'Brasil',
  jobType:      [],
  linkedinUrl:  '',
  githubUrl:    '',
  portfolioUrl: '',
  blogUrl:      '',
  otherLinks:   [],
}

// ── Constantes de UI ──────────────────────────────────────────────────────

export const JOB_TYPES = [
  'CLT', 'PJ', 'Freelance', 'Estágio', 'Trainee', 'Remoto', 'Híbrido', 'Presencial',
]

export const STATES_BR = [
  'AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT',
  'PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO',
]

// Gera as iniciais do nome para exibir no avatar placeholder
export function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()
}
