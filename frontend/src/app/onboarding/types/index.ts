// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados e constantes de navegação do wizard /onboarding.

export type LinkItem = { label: string; url: string }

// Shape do formulário — objeto único, mesma razão do /profile
export type FormData = {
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

// Set de campos pré-preenchidos via OAuth — determina quais badges "Auto" aparecem
export type PrefilledKeys = Set<keyof FormData>

// Campos de texto simples (usados no loop de pré-preenchimento)
export const TEXT_FIELDS: (keyof FormData)[] = [
  'full_name', 'phone', 'city', 'state', 'country',
  'linkedin_url', 'github_url', 'portfolio_url', 'blog_url', 'instagram_url',
]

export const EMPTY: FormData = {
  full_name: '', phone: '', city: '', state: '', country: 'Brasil',
  job_type: [],
  linkedin_url: '', github_url: '', portfolio_url: '',
  blog_url: '', instagram_url: '', other_links: [],
}
