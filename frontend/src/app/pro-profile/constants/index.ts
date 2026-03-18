// ── constants/index.ts ────────────────────────────────────────────────────
// Dados estáticos da rota /pro-profile:
// opções de selects, configs de seção e valores empty/initial.

import {
  Target, Wrench, Briefcase, FolderGit2,
  GraduationCap, Award, Languages,
} from 'lucide-react'
import type { ComponentType } from 'react'
import type {
  SectionId, ProfileData,
  Experience, Project, Education, Certification,
} from '../types'

// ── Opções de selects ─────────────────────────────────────────────────────

export const SENIORITY_LEVELS = [
  'Estágio', 'Júnior', 'Pleno', 'Sênior', 'Especialista', 'Líder/Gerente',
]

export const SKILL_LEVELS = ['Básico', 'Intermediário', 'Avançado', 'Expert']

export const LANGUAGE_LEVELS = [
  'A1 – Iniciante', 'A2 – Básico', 'B1 – Intermediário',
  'B2 – Intermediário avançado', 'C1 – Avançado', 'C2 – Proficiente', 'Nativo',
]

export const SKILL_CATEGORIES = [
  'Linguagens', 'Frameworks', 'Banco de Dados', 'Cloud',
  'DevOps', 'Ferramentas', 'Soft Skills', 'Outros',
]

export const DEGREE_TYPES = [
  'Ensino Médio', 'Técnico', 'Tecnólogo', 'Bacharel', 'Licenciatura',
  'Pós-graduação', 'MBA', 'Mestrado', 'Doutorado', 'Bootcamp', 'Curso livre',
]

// ── Config das seções da sidebar ──────────────────────────────────────────

export type SectionConfig = {
  id:       SectionId
  label:    string
  icon:     ComponentType<{ className?: string }>
  subtitle: string
}

export const SECTIONS: SectionConfig[] = [
  { id: 'target_jobs',    label: 'Vagas desejadas',  icon: Target,       subtitle: 'Cargos e senioridade que você busca' },
  { id: 'skills',         label: 'Competências',     icon: Wrench,       subtitle: 'Habilidades técnicas e comportamentais' },
  { id: 'experiences',    label: 'Experiências',     icon: Briefcase,    subtitle: 'Histórico profissional' },
  { id: 'projects',       label: 'Projetos',         icon: FolderGit2,   subtitle: 'Projetos pessoais, open source, freelance' },
  { id: 'education',      label: 'Educação',         icon: GraduationCap, subtitle: 'Formação acadêmica e cursos' },
  { id: 'certifications', label: 'Certificações',    icon: Award,        subtitle: 'Certificações e cursos com certificado' },
  { id: 'languages',      label: 'Idiomas',          icon: Languages,    subtitle: 'Idiomas e nível de fluência' },
]

// ── Valores empty para cada tipo ──────────────────────────────────────────

export const EMPTY_EXP: Experience = {
  job_title: '', company: '', location: '', start_date: '', end_date: '',
  is_current: false, description: '', achievements: [], technologies: [],
}

export const EMPTY_PROJ: Project = {
  name: '', description: '', url: '', repo_url: '',
  technologies: [], start_date: '', end_date: '', is_ongoing: false,
}

export const EMPTY_EDU: Education = {
  institution: '', degree: '', field: '',
  start_date: '', end_date: '', is_ongoing: false, description: '',
}

export const EMPTY_CERT: Certification = {
  name: '', issuer: '', description: '',
  issued_year: '', expiry_year: '', url: '',
}

// ── Estado inicial do perfil ──────────────────────────────────────────────

export const INITIAL_DATA: ProfileData = {
  target_jobs:    [{ title: '', seniority: 'Pleno' }],
  skills:         [],
  experiences:    [],
  projects:       [],
  education:      [],
  certifications: [],
  languages:      [{ name: 'Português', level: 'Nativo' }],
}

// Campos do modal de edição (usado em EditModal do kanban — padrão reutilizável)
export const EDIT_FIELDS_CERT = [
  { label: 'Nome',         key: 'name',         type: 'text'   },
  { label: 'Emitido por',  key: 'issuer',        type: 'text'   },
  { label: 'Descrição',    key: 'description',   type: 'text'   },
  { label: 'Ano emitido',  key: 'issued_year',   type: 'number' },
  { label: 'Expira em',    key: 'expiry_year',   type: 'number' },
  { label: 'Link',         key: 'url',           type: 'text'   },
] as const
