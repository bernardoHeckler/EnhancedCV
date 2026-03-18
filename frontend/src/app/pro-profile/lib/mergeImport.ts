// ── lib/mergeImport.ts ────────────────────────────────────────────────────
// Lógica de merge entre perfil existente e dados importados via PDF.
//
// ⚙️  Estratégia de merge por tipo de dado:
//
//   Listas com identidade única (skills, projects, certs, languages):
//     → Concatena, deduplicando por nome (case-insensitive)
//
//   Listas ordenadas sem deduplicação simples (experiences, education):
//     → Se a seção estava vazia: substitui
//     → Se já tinha dados: concatena (o usuário pode remover duplicatas)
//
//   target_jobs:
//     → Só substitui se o campo estava vazio (evita perder intenção do usuário)
//
// Isolada aqui para facilitar testes unitários independentes da UI.

import { toMonthInput } from '../types'
import type { ProfileData } from '../types'

export function mergeImportedData(
  prev: ProfileData,
  imported: Partial<ProfileData>
): ProfileData {
  const merged: ProfileData = { ...prev }

  // ── Experiences ───────────────────────────────────────────────────────
  if ((imported.experiences ?? []).length > 0) {
    const existingEmpty = prev.experiences.length === 0 ||
      prev.experiences.every(e => !e.job_title.trim() && !e.company.trim())
    const normalized = imported.experiences!.map(e => ({
      ...e,
      start_date: toMonthInput(e.start_date),
      end_date:   toMonthInput(e.end_date),
    }))
    merged.experiences = existingEmpty
      ? normalized
      : [...prev.experiences, ...normalized]
  }

  // ── Skills (deduplica por nome) ───────────────────────────────────────
  if ((imported.skills ?? []).length > 0) {
    const existingNames = new Set(prev.skills.map(s => s.name.toLowerCase()))
    const newSkills = (imported.skills ?? []).filter(
      s => !existingNames.has(s.name.toLowerCase())
    )
    merged.skills = [...prev.skills, ...newSkills]
  }

  // ── Education ────────────────────────────────────────────────────────
  if ((imported.education ?? []).length > 0) {
    const existingEmpty = prev.education.length === 0 ||
      prev.education.every(e => !e.institution.trim() && !e.field.trim())
    const normalized = imported.education!.map(e => ({
      ...e,
      start_date: toMonthInput(e.start_date),
      end_date:   toMonthInput(e.end_date),
    }))
    merged.education = existingEmpty
      ? normalized
      : [...prev.education, ...normalized]
  }

  // ── Projects (deduplica por nome) ────────────────────────────────────
  if ((imported.projects ?? []).length > 0) {
    const existingNames = new Set(prev.projects.map(p => p.name.toLowerCase()))
    const newProjects = (imported.projects ?? []).filter(
      p => !existingNames.has(p.name.toLowerCase())
    )
    merged.projects = [...prev.projects, ...newProjects]
  }

  // ── Certifications (deduplica por nome) ──────────────────────────────
  if ((imported.certifications ?? []).length > 0) {
    const existingNames = new Set(prev.certifications.map(c => c.name.toLowerCase()))
    const newCerts = (imported.certifications ?? []).filter(
      c => !existingNames.has(c.name.toLowerCase())
    )
    merged.certifications = [...prev.certifications, ...newCerts]
  }

  // ── Languages (deduplica por nome) ───────────────────────────────────
  if ((imported.languages ?? []).length > 0) {
    const existingNames = new Set(prev.languages.map(l => l.name.toLowerCase()))
    const newLangs = (imported.languages ?? []).filter(
      l => !existingNames.has(l.name.toLowerCase())
    )
    merged.languages = [...prev.languages, ...newLangs]
  }

  // ── Target jobs (só substitui se vazio) ──────────────────────────────
  if ((imported.target_jobs ?? []).length > 0) {
    const existingEmpty = prev.target_jobs.every(t => !t.title.trim())
    if (existingEmpty) merged.target_jobs = imported.target_jobs!
  }

  return merged
}
