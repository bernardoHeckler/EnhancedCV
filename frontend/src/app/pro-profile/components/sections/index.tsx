// ── components/sections/index.tsx ────────────────────────────────────────
// As 7 seções do perfil profissional.
// Cada seção recebe `data`, `updateList`, `addItem`, `removeItem`, `sec` (save state).
//
// Agrupadas num único arquivo porque:
//   - Cada seção é pequena e segue o mesmo padrão
//   - São sempre importadas juntas no page.tsx
//   - Se alguma crescer significativamente, extraia para arquivo próprio

import { Plus, Trash2 } from 'lucide-react'
import {
  Target, Wrench, Briefcase, FolderGit2,
  GraduationCap, Award, Languages,
} from 'lucide-react'
import {
  SENIORITY_LEVELS, SKILL_LEVELS, SKILL_CATEGORIES,
  LANGUAGE_LEVELS, DEGREE_TYPES,
  EMPTY_EXP, EMPTY_PROJ, EMPTY_EDU, EMPTY_CERT,
} from '../../constants'
import { TagInput, AchievementInput, SaveBar, SectionWrapper } from '../ui'
import type { ProfileData, SectionSaveState } from '../../types'

// Props compartilhadas por todas as seções
type SectionProps = {
  data:       ProfileData
  updateList: (key: keyof ProfileData, index: number, field: any, value: any) => void
  addItem:    (key: keyof ProfileData, empty: any) => void
  removeItem: (key: keyof ProfileData, index: number) => void
  sec:        SectionSaveState
  onSave:     () => void
}

// ── Vagas desejadas ───────────────────────────────────────────────────────
export function TargetJobsSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Vagas desejadas" subtitle="Quais cargos você está buscando?" icon={Target}>
      {data.target_jobs.map((job, i) => (
        <div key={i} className="card space-y-4 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">Cargo {i + 1}</span>
            {data.target_jobs.length > 1 && (
              <button onClick={() => removeItem('target_jobs', i)}
                className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <input className="input-field w-full"
            placeholder="Ex: Desenvolvedor Python, DevOps Engineer..."
            value={job.title}
            onChange={e => updateList('target_jobs', i, 'title', e.target.value)}
          />
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Senioridade</p>
            <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3">
              {SENIORITY_LEVELS.map(s => (
                <button key={s} onClick={() => updateList('target_jobs', i, 'seniority', s)}
                  className={`w-full sm:w-auto px-3 py-2 rounded-lg text-xs font-medium border transition-all
                    ${job.seniority === s
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
      <button onClick={() => addItem('target_jobs', { title: '', seniority: 'Pleno' })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar outro cargo
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Competências ──────────────────────────────────────────────────────────
export function SkillsSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Competências técnicas" subtitle="Liste suas habilidades por categoria." icon={Wrench}>
      {data.skills.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma habilidade adicionada ainda.</p>}
      <div className="space-y-2">
        {data.skills.map((skill, i) => (
          <div key={i} className="card grid grid-cols-3 gap-3 items-end py-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Categoria</label>
              <select className="input-field" value={skill.category}
                onChange={e => updateList('skills', i, 'category', e.target.value)}>
                <option value="">Selecione</option>
                {SKILL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Habilidade</label>
              <input className="input-field" placeholder="Ex: Python" value={skill.name}
                onChange={e => updateList('skills', i, 'name', e.target.value)} />
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">Nível</label>
                <select className="input-field" value={skill.level}
                  onChange={e => updateList('skills', i, 'level', e.target.value)}>
                  <option value="">—</option>
                  {SKILL_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <button onClick={() => removeItem('skills', i)}
                className="text-gray-300 hover:text-red-500 pb-2 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => addItem('skills', { category: '', name: '', level: '' })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar habilidade
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Experiências ──────────────────────────────────────────────────────────
export function ExperiencesSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Experiências profissionais" subtitle="Mais recente primeiro." icon={Briefcase}>
      {data.experiences.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma experiência adicionada ainda.</p>}
      {data.experiences.map((exp, i) => (
        <div key={i} className="card space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700 text-sm">
              {exp.job_title || exp.company ? `${exp.job_title || '?'} — ${exp.company || '?'}` : `Experiência ${i + 1}`}
            </span>
            <button onClick={() => removeItem('experiences', i)} className="text-gray-300 hover:text-red-500 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Cargo</label>
              <input className="input-field" placeholder="Ex: Dev Python" value={exp.job_title}
                onChange={e => updateList('experiences', i, 'job_title', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Empresa</label>
              <input className="input-field" placeholder="Ex: Nubank" value={exp.company}
                onChange={e => updateList('experiences', i, 'company', e.target.value)} /></div>
          </div>
          <div><label className="text-xs text-gray-500 mb-1 block">Localização</label>
            <input className="input-field" placeholder="Ex: São Paulo, SP (Remoto)" value={exp.location}
              onChange={e => updateList('experiences', i, 'location', e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Início</label>
              <input type="month" className="input-field" value={exp.start_date}
                onChange={e => updateList('experiences', i, 'start_date', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Fim</label>
              <input type="month" className="input-field" value={exp.end_date} disabled={exp.is_current}
                onChange={e => updateList('experiences', i, 'end_date', e.target.value)} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={exp.is_current}
              onChange={e => updateList('experiences', i, 'is_current', e.target.checked)}
              className="w-4 h-4 rounded" /> Emprego atual
          </label>
          <div><label className="text-xs text-gray-500 mb-1 block">O que fazia</label>
            <textarea className="input-field min-h-64 resize-none" rows={3} placeholder="Descreva suas responsabilidades..."
              value={exp.description} onChange={e => updateList('experiences', i, 'description', e.target.value)} /></div>
          <div><label className="text-xs text-gray-500 mb-2 block">Conquistas & resultados</label>
            <AchievementInput values={exp.achievements} onChange={v => updateList('experiences', i, 'achievements', v)} /></div>
          <div><label className="text-xs text-gray-500 mb-2 block">Tecnologias</label>
            <TagInput values={exp.technologies} placeholder="Ex: Python, Django..." onChange={v => updateList('experiences', i, 'technologies', v)} /></div>
        </div>
      ))}
      <button onClick={() => addItem('experiences', { ...EMPTY_EXP })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar experiência
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Projetos ──────────────────────────────────────────────────────────────
export function ProjectsSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Projetos" subtitle="Projetos pessoais, open source ou freelance." icon={FolderGit2}>
      {data.projects.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhum projeto adicionado ainda.</p>}
      {data.projects.map((proj, i) => (
        <div key={i} className="card space-y-3">
          <div><label className="text-xs text-gray-500 mb-1 block">Nome</label>
            <div className="flex gap-6 justify-between">
              <input className="input-field" placeholder="Ex: EnhancedCV" value={proj.name}
                onChange={e => updateList('projects', i, 'name', e.target.value)} />
              <button onClick={() => removeItem('projects', i)} className="text-gray-300 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div><label className="text-xs text-gray-500 mb-1 block">Descrição</label>
            <textarea className="input-field min-h-64 resize-none" rows={2} placeholder="O que o projeto faz..."
              value={proj.description} onChange={e => updateList('projects', i, 'description', e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Link do projeto</label>
              <input className="input-field" placeholder="https://..." value={proj.url}
                onChange={e => updateList('projects', i, 'url', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Repositório</label>
              <input className="input-field" placeholder="https://github.com/..." value={proj.repo_url}
                onChange={e => updateList('projects', i, 'repo_url', e.target.value)} /></div>
          </div>
          <div><label className="text-xs text-gray-500 mb-2 block">Tecnologias</label>
            <TagInput values={proj.technologies} placeholder="Ex: Next.js, FastAPI..."
              onChange={v => updateList('projects', i, 'technologies', v)} /></div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={proj.is_ongoing}
              onChange={e => updateList('projects', i, 'is_ongoing', e.target.checked)}
              className="w-4 h-4 rounded" /> Em andamento
          </label>
        </div>
      ))}
      <button onClick={() => addItem('projects', { ...EMPTY_PROJ })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar projeto
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Educação ──────────────────────────────────────────────────────────────
export function EducationSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Educação" subtitle="Formação acadêmica, cursos e bootcamps." icon={GraduationCap}>
      {data.education.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma formação adicionada ainda.</p>}
      {data.education.map((edu, i) => (
        <div key={i} className="card space-y-3">
          <div><label className="text-xs text-gray-500 mb-1 block">Instituição</label>
            <div className="flex gap-4 justify-between">
              <input className="input-field" placeholder="Ex: UFRGS, Rocketseat..." value={edu.institution}
                onChange={e => updateList('education', i, 'institution', e.target.value)} />
              <button onClick={() => removeItem('education', i)} className="text-gray-300 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Tipo</label>
              <select className="input-field" value={edu.degree}
                onChange={e => updateList('education', i, 'degree', e.target.value)}>
                <option value="">Selecione</option>
                {DEGREE_TYPES.map(d => <option key={d}>{d}</option>)}
              </select></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Curso / Área</label>
              <input className="input-field" placeholder="Ex: Ciência da Computação" value={edu.field}
                onChange={e => updateList('education', i, 'field', e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Início</label>
              <input type="month" className="input-field" value={edu.start_date}
                onChange={e => updateList('education', i, 'start_date', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Conclusão</label>
              <input type="month" className="input-field" value={edu.end_date} disabled={edu.is_ongoing}
                onChange={e => updateList('education', i, 'end_date', e.target.value)} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={edu.is_ongoing}
              onChange={e => updateList('education', i, 'is_ongoing', e.target.checked)}
              className="w-4 h-4 rounded" /> Em andamento
          </label>
          <div><label className="text-xs text-gray-500 mb-1 block">Sobre</label>
            <textarea className="input-field min-h-64 resize-none" rows={2} placeholder="Principais disciplinas, foco..."
              value={edu.description} onChange={e => updateList('education', i, 'description', e.target.value)} /></div>
        </div>
      ))}
      <button onClick={() => addItem('education', { ...EMPTY_EDU })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar formação
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Certificações ─────────────────────────────────────────────────────────
export function CertificationsSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Certificações" subtitle="Certificações e cursos com certificado." icon={Award}>
      {data.certifications.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma certificação adicionada ainda.</p>}
      {data.certifications.map((cert, i) => (
        <div key={i} className="card space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-700 text-sm">{cert.name || `Certificação ${i + 1}`}</span>
            <button onClick={() => removeItem('certifications', i)} className="text-gray-300 hover:text-red-500 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Nome</label>
              <input className="input-field" placeholder="Ex: AWS Solutions Architect" value={cert.name}
                onChange={e => updateList('certifications', i, 'name', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Emitido por</label>
              <input className="input-field" placeholder="Ex: Amazon, Alura..." value={cert.issuer}
                onChange={e => updateList('certifications', i, 'issuer', e.target.value)} /></div>
          </div>
          <div><label className="text-xs text-gray-500 mb-1 block">Para que serve</label>
            <input className="input-field" placeholder="Ex: Valida conhecimentos em AWS" value={cert.description}
              onChange={e => updateList('certifications', i, 'description', e.target.value)} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Ano emitido</label>
              <input type="number" className="input-field" placeholder="2024" value={cert.issued_year}
                onChange={e => updateList('certifications', i, 'issued_year', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Expira em</label>
              <input type="number" className="input-field" placeholder="2027" value={cert.expiry_year}
                onChange={e => updateList('certifications', i, 'expiry_year', e.target.value)} /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Link</label>
              <input className="input-field" placeholder="https://..." value={cert.url}
                onChange={e => updateList('certifications', i, 'url', e.target.value)} /></div>
          </div>
        </div>
      ))}
      <button onClick={() => addItem('certifications', { ...EMPTY_CERT })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar certificação
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}

// ── Idiomas ───────────────────────────────────────────────────────────────
export function LanguagesSection({ data, updateList, addItem, removeItem, sec, onSave }: SectionProps) {
  return (
    <SectionWrapper title="Idiomas" subtitle="Idiomas que você domina e nível de fluência." icon={Languages}>
      <div className="space-y-2">
        {data.languages.map((lang, i) => (
          <div key={i} className="card grid grid-cols-2 gap-3 items-end py-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Idioma</label>
              <input className="input-field" placeholder="Ex: Inglês" value={lang.name}
                onChange={e => updateList('languages', i, 'name', e.target.value)} /></div>
            <div className="flex gap-2 items-end">
              <div className="flex-1"><label className="text-xs text-gray-500 mb-1 block">Nível</label>
                <select className="input-field" value={lang.level}
                  onChange={e => updateList('languages', i, 'level', e.target.value)}>
                  <option value="">Selecione</option>
                  {LANGUAGE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select></div>
              {i > 0 && (
                <button onClick={() => removeItem('languages', i)}
                  className="text-gray-300 hover:text-red-500 pb-2 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <button onClick={() => addItem('languages', { name: '', level: '' })}
        className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
        <Plus className="w-4 h-4" /> Adicionar idioma
      </button>
      <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={onSave} />
    </SectionWrapper>
  )
}
