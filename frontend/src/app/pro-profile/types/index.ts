// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados da rota /pro-profile.
// Cada tipo espelha um array retornado pelo endpoint /pro-profile/snapshot.

export type TargetJob     = { title: string; seniority: string }
export type Skill         = { category: string; name: string; level: string }
export type Experience    = {
  job_title: string; company: string; location: string
  start_date: string; end_date: string; is_current: boolean
  description: string; achievements: string[]; technologies: string[]
}
export type Project       = {
  name: string; description: string; url: string; repo_url: string
  technologies: string[]; start_date: string; end_date: string; is_ongoing: boolean
}
export type Education     = {
  institution: string; degree: string; field: string
  start_date: string; end_date: string; is_ongoing: boolean; description: string
}
export type Certification = {
  name: string; issuer: string; description: string
  issued_year: string; expiry_year: string; url: string
}
export type Language      = { name: string; level: string }

export type ProfileData = {
  target_jobs:    TargetJob[]
  skills:         Skill[]
  experiences:    Experience[]
  projects:       Project[]
  education:      Education[]
  certifications: Certification[]
  languages:      Language[]
}

// ID das seções — union type garante type-safety nas navegações
export type SectionId =
  | 'target_jobs' | 'skills' | 'experiences'
  | 'projects' | 'education' | 'certifications' | 'languages'

// Estado de save por seção (saving / saved / error)
export type SectionSaveState = { saving: boolean; saved: boolean; error: string }
export type AllSectionStates = Record<SectionId, SectionSaveState>

// ── Utilitário de data ────────────────────────────────────────────────────
// Converte ISO date string para formato compatível com <input type="month">
export function toMonthInput(d: string | null | undefined): string {
  return d ? d.slice(0, 7) : ''
}

// Conta itens preenchidos de uma seção (usado pelos badges da sidebar)
export function countItems(data: ProfileData, id: SectionId): number {
  const arr = data[id] as any[]
  if (id === 'target_jobs')    return arr.filter(t => t.title?.trim()).length
  if (id === 'skills')         return arr.filter(s => s.name?.trim()).length
  if (id === 'experiences')    return arr.filter(e => e.job_title?.trim() || e.company?.trim()).length
  if (id === 'projects')       return arr.filter(p => p.name?.trim()).length
  if (id === 'education')      return arr.filter(e => e.institution?.trim() || e.field?.trim()).length
  if (id === 'certifications') return arr.filter(c => c.name?.trim()).length
  if (id === 'languages')      return arr.filter(l => l.name?.trim()).length
  return 0
}
