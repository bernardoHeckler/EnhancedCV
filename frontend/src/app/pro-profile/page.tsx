'use client'
// cspell:disable

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import {
  FileText, Target, Wrench, Briefcase, FolderGit2, GraduationCap,
  Award, Languages, Plus, Trash2, Loader2, ChevronLeft, X,
  CheckCircle2, Save, AlertCircle, Menu, Sparkles, Upload,
  FileUp, ArrowRight, RefreshCw
} from 'lucide-react'
import { Suspense } from 'react'

// ── Types ──────────────────────────────────────────────────────────────────
type TargetJob = { title: string; seniority: string }
type Skill = { category: string; name: string; level: string }
type Experience = { job_title: string; company: string; location: string; start_date: string; end_date: string; is_current: boolean; description: string; achievements: string[]; technologies: string[] }
type Project = { name: string; description: string; url: string; repo_url: string; technologies: string[]; start_date: string; end_date: string; is_ongoing: boolean }
type Education = { institution: string; degree: string; field: string; start_date: string; end_date: string; is_ongoing: boolean; description: string }
type Certification = { name: string; issuer: string; description: string; issued_year: string; expiry_year: string; url: string }
type Language = { name: string; level: string }

type ProfileData = {
  target_jobs: TargetJob[]
  skills: Skill[]
  experiences: Experience[]
  projects: Project[]
  education: Education[]
  certifications: Certification[]
  languages: Language[]
}

// ── Constantes ────────────────────────────────────────────────────────────
const SENIORITY_LEVELS = ['Estágio', 'Júnior', 'Pleno', 'Sênior', 'Especialista', 'Líder/Gerente']
const SKILL_LEVELS = ['Básico', 'Intermediário', 'Avançado', 'Expert']
const LANGUAGE_LEVELS = ['A1 – Iniciante', 'A2 – Básico', 'B1 – Intermediário', 'B2 – Intermediário avançado', 'C1 – Avançado', 'C2 – Proficiente', 'Nativo']
const SKILL_CATEGORIES = ['Linguagens', 'Frameworks', 'Banco de Dados', 'Cloud', 'DevOps', 'Ferramentas', 'Soft Skills', 'Outros']
const DEGREE_TYPES = ['Ensino Médio', 'Técnico', 'Tecnólogo', 'Bacharel', 'Licenciatura', 'Pós-graduação', 'MBA', 'Mestrado', 'Doutorado', 'Bootcamp', 'Curso livre']

const EMPTY_EXP: Experience = { job_title: '', company: '', location: '', start_date: '', end_date: '', is_current: false, description: '', achievements: [], technologies: [] }
const EMPTY_PROJ: Project = { name: '', description: '', url: '', repo_url: '', technologies: [], start_date: '', end_date: '', is_ongoing: false }
const EMPTY_EDU: Education = { institution: '', degree: '', field: '', start_date: '', end_date: '', is_ongoing: false, description: '' }
const EMPTY_CERT: Certification = { name: '', issuer: '', description: '', issued_year: '', expiry_year: '', url: '' }

const INITIAL_DATA: ProfileData = {
  target_jobs: [{ title: '', seniority: 'Pleno' }],
  skills: [],
  experiences: [],
  projects: [],
  education: [],
  certifications: [],
  languages: [{ name: 'Português', level: 'Nativo' }],
}

type SectionId = 'target_jobs' | 'skills' | 'experiences' | 'projects' | 'education' | 'certifications' | 'languages'

const SECTIONS: { id: SectionId; label: string; icon: any; subtitle: string }[] = [
  { id: 'target_jobs', label: 'Vagas desejadas', icon: Target, subtitle: 'Cargos e senioridade que você busca' },
  { id: 'skills', label: 'Competências', icon: Wrench, subtitle: 'Habilidades técnicas e comportamentais' },
  { id: 'experiences', label: 'Experiências', icon: Briefcase, subtitle: 'Histórico profissional' },
  { id: 'projects', label: 'Projetos', icon: FolderGit2, subtitle: 'Projetos pessoais, open source, freelance' },
  { id: 'education', label: 'Educação', icon: GraduationCap, subtitle: 'Formação acadêmica e cursos' },
  { id: 'certifications', label: 'Certificações', icon: Award, subtitle: 'Certificações e cursos com certificado' },
  { id: 'languages', label: 'Idiomas', icon: Languages, subtitle: 'Idiomas e nível de fluência' },
]

function toMonthInput(d: string | null | undefined) { return d ? d.slice(0, 7) : '' }

function countItems(data: ProfileData, id: SectionId): number {
  const arr = data[id] as any[]
  if (id === 'target_jobs') return arr.filter(t => t.title?.trim()).length
  if (id === 'skills') return arr.filter(s => s.name?.trim()).length
  if (id === 'experiences') return arr.filter(e => e.job_title?.trim() || e.company?.trim()).length
  if (id === 'projects') return arr.filter(p => p.name?.trim()).length
  if (id === 'education') return arr.filter(e => e.institution?.trim() || e.field?.trim()).length
  if (id === 'certifications') return arr.filter(c => c.name?.trim()).length
  if (id === 'languages') return arr.filter(l => l.name?.trim()).length
  return 0
}

// ── TagInput ──────────────────────────────────────────────────────────────
function TagInput({ values, onChange, placeholder }: { values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [input, setInput] = useState('')
  function add() { const v = input.trim(); if (v && !values.includes(v)) onChange([...values, v]); setInput('') }
  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input className="input-field flex-1" placeholder={placeholder} value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())} />
        <button type="button" onClick={add} className="btn-secondary px-3 py-2"><Plus className="w-4 h-4" /></button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v, i) => (
          <span key={i} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-xs px-2.5 py-1 rounded-full">
            {v}<button onClick={() => onChange(values.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
          </span>
        ))}
      </div>
    </div>
  )
}

function AchievementInput({ values, onChange }: { values: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState('')
  function add() { const v = input.trim(); if (v) { onChange([...values, v]); setInput('') } }
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input className="input-field flex-1" placeholder="Ex: Reduziu o tempo de deploy em 40%" value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())} />
        <button type="button" onClick={add} className="btn-secondary px-3 py-2"><Plus className="w-4 h-4" /></button>
      </div>
      <div className="space-y-1">
        {values.map((v, i) => (
          <div key={i} className="flex items-start gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm">
            <span className="text-blue-500 mt-0.5 shrink-0">•</span>
            <span className="flex-1 text-gray-700">{v}</span>
            <button onClick={() => onChange(values.filter((_, idx) => idx !== i))}><X className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" /></button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── SaveBar ───────────────────────────────────────────────────────────────
function SaveBar({ saving, saved, error, onSave }: { saving: boolean; saved: boolean; error: string; onSave: () => void }) {
  return (
    <div className="flex items-center justify-between pt-5 mt-5 border-t border-gray-100">
      <div className="text-sm">
        {error && <span className="flex items-center gap-1.5 text-red-600"><AlertCircle className="w-4 h-4" />{error}</span>}
        {saved && !error && <span className="flex items-center gap-1.5 text-green-600"><CheckCircle2 className="w-4 h-4" /> Salvo com sucesso!</span>}
      </div>
      <button onClick={onSave} disabled={saving}
        className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Salvando...' : 'Salvar seção'}
      </button>
    </div>
  )
}

// ── Modal de importação de CV ─────────────────────────────────────────────
function ImportCVModal({
  onClose, onImport,
}: {
  onClose: () => void
  onImport: (data: Partial<ProfileData>) => void
}) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<Partial<ProfileData> | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const tokenRef = useRef<string>('')

  async function getToken() {
    if (tokenRef.current) return tokenRef.current
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Sessão expirada')
    tokenRef.current = session.access_token
    return tokenRef.current
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f?.type === 'application/pdf') setFile(f)
    else setError('Apenas arquivos PDF são aceitos.')
  }

  async function handleExtract() {
    if (!file) return
    setLoading(true); setError(''); setPreview(null)
    try {
      const token = await getToken()
      const form = new FormData()
      form.append('file', file)
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pro-profile/extract`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Erro ao processar PDF.')
      setPreview(data)
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  // Contagens do preview
  const counts = preview ? {
    exp: (preview.experiences ?? []).length,
    skill: (preview.skills ?? []).length,
    edu: (preview.education ?? []).length,
    proj: (preview.projects ?? []).length,
    cert: (preview.certifications ?? []).length,
    lang: (preview.languages ?? []).length,
  } : null

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
              <FileUp className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900 text-sm">Importar currículo (PDF)</h2>
              <p className="text-xs text-gray-400">A IA extrai os dados automaticamente</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-300 hover:text-gray-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="overflow-y-auto flex-1 p-5 space-y-4">

          {/* Dropzone */}
          {!preview && (
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${dragging ? 'border-blue-400 bg-blue-50' :
                file ? 'border-green-400 bg-green-50' :
                  'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}>
              <input ref={fileRef} type="file" accept=".pdf" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) { setFile(f); setError('') } }} />
              {file ? (
                <div className="space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto" />
                  <p className="font-medium text-gray-800 text-sm">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB</p>
                  <button type="button" onClick={e => { e.stopPropagation(); setFile(null) }}
                    className="text-xs text-red-400 hover:text-red-600">Remover</button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="w-10 h-10 text-gray-300 mx-auto" />
                  <p className="text-sm font-medium text-gray-600">Arraste o PDF aqui ou clique para selecionar</p>
                  <p className="text-xs text-gray-400">Máximo 5MB · PDF com texto selecionável</p>
                </div>
              )}
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{error}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center gap-3 py-6">
              <div className="relative">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                  <Loader2 className="w-3 h-3 text-white animate-spin" />
                </div>
              </div>
              <p className="text-sm text-gray-500">IA extraindo dados do currículo...</p>
              <p className="text-xs text-gray-400">Isso pode levar 15–30 segundos</p>
            </div>
          )}

          {/* Preview do que foi extraído */}
          {preview && counts && !loading && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <p className="font-medium text-gray-800 text-sm">Dados extraídos com sucesso!</p>
              </div>

              {/* Resumo visual */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Experiências', count: counts.exp },
                  { label: 'Competências', count: counts.skill },
                  { label: 'Formações', count: counts.edu },
                  { label: 'Projetos', count: counts.proj },
                  { label: 'Certificações', count: counts.cert },
                  { label: 'Idiomas', count: counts.lang },
                ].map(({ label, count }) => (
                  <div key={label} className={`rounded-xl p-2.5 text-center border ${count > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100'}`}>
                    <p className={`text-lg font-bold ${count > 0 ? 'text-green-700' : 'text-gray-400'}`}>{count}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>

              {/* Primeiras experiências */}
              {(preview.experiences ?? []).length > 0 && (
                <div className="bg-gray-50 rounded-xl p-3 space-y-1">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Experiências encontradas:</p>
                  {(preview.experiences ?? []).slice(0, 3).map((e, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-700">
                      <Briefcase className="w-3 h-3 text-blue-400 shrink-0" />
                      <span className="font-medium">{e.job_title}</span>
                      {e.company && <span className="text-gray-400">— {e.company}</span>}
                    </div>
                  ))}
                  {(preview.experiences ?? []).length > 3 && (
                    <p className="text-xs text-gray-400 pl-5">+{(preview.experiences ?? []).length - 3} mais...</p>
                  )}
                </div>
              )}

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-xs text-amber-700">
                  <strong>⚠️ Revise antes de salvar.</strong> A IA pode cometer erros em datas, nomes ou detalhes. Confira cada seção após importar.
                </p>
              </div>

              {/* Botão de tentar novamente */}
              <button onClick={() => { setPreview(null); setFile(null) }}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600">
                <RefreshCw className="w-3 h-3" /> Usar outro arquivo
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 flex justify-between gap-3">
          <button onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
          {!preview ? (
            <button onClick={handleExtract} disabled={!file || loading}
              className="btn-primary flex items-center gap-2 text-sm">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Processando...' : 'Extrair com IA'}
            </button>
          ) : (
            <button onClick={() => { onImport(preview); onClose() }}
              className="btn-primary flex items-center gap-2 text-sm">
              <ArrowRight className="w-4 h-4" /> Pré-preencher perfil
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────
function ProProfileContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initSection = (searchParams.get('section') as SectionId) || 'target_jobs'

  const [activeSection, setActiveSection] = useState<SectionId>(
    SECTIONS.find(s => s.id === initSection) ? initSection : 'target_jobs'
  )
  const [data, setData] = useState<ProfileData>(INITIAL_DATA)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showImport, setShowImport] = useState(false)

  const [sectionState, setSectionState] = useState<Record<SectionId, { saving: boolean; saved: boolean; error: string }>>(
    Object.fromEntries(SECTIONS.map(s => [s.id, { saving: false, saved: false, error: '' }])) as any
  )

  const tokenRef = useRef<string>('')
  async function getToken() {
    if (tokenRef.current) return tokenRef.current
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    tokenRef.current = session.access_token
    return tokenRef.current
  }

  // ── Carrega snapshot ─────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pro-profile/snapshot`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (!res.ok) return
        const snap = await res.json()
        const hasData = Object.values(snap).some((arr: any) => arr.length > 0)
        if (!hasData) return

        setData({
          target_jobs: snap.target_jobs.length > 0
            ? snap.target_jobs.map((t: any) => ({ title: t.title || '', seniority: t.seniority || 'Pleno' }))
            : INITIAL_DATA.target_jobs,
          skills: snap.skills.map((s: any) => ({ category: s.category || '', name: s.name || '', level: s.level || '' })),
          experiences: snap.experiences.map((e: any) => ({
            job_title: e.job_title || '', company: e.company || '', location: e.location || '',
            start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date),
            is_current: e.is_current || false, description: e.description || '',
            achievements: e.achievements || [], technologies: e.technologies || [],
          })),
          projects: snap.projects.map((p: any) => ({
            name: p.name || '', description: p.description || '', url: p.url || '', repo_url: p.repo_url || '',
            technologies: p.technologies || [], start_date: toMonthInput(p.start_date),
            end_date: toMonthInput(p.end_date), is_ongoing: p.is_ongoing || false,
          })),
          education: snap.education.map((e: any) => ({
            institution: e.institution || '', degree: e.degree || '', field: e.field || '',
            start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date),
            is_ongoing: e.is_ongoing || false, description: e.description || '',
          })),
          certifications: snap.certifications.map((c: any) => ({
            name: c.name || '', issuer: c.issuer || '', description: c.description || '',
            issued_year: c.issued_year ? String(c.issued_year) : '',
            expiry_year: c.expiry_year ? String(c.expiry_year) : '', url: c.url || '',
          })),
          languages: snap.languages.length > 0
            ? snap.languages.map((l: any) => ({ name: l.name || '', level: l.level || '' }))
            : INITIAL_DATA.languages,
        })
      } catch { } finally { setLoading(false) }
    }
    load()
  }, [])

  // ── Importação de CV ─────────────────────────────────────────────────
  function handleImport(imported: Partial<ProfileData>) {
    setData(prev => {
      const merged: ProfileData = { ...prev }

      // Mescla: dados importados sobrescrevem se a seção estiver vazia, senão concatena
      if ((imported.experiences ?? []).length > 0) {
        const existingEmpty = prev.experiences.length === 0 ||
          prev.experiences.every(e => !e.job_title.trim() && !e.company.trim())
        merged.experiences = existingEmpty
          ? imported.experiences!.map(e => ({ ...e, start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date) }))
          : [...prev.experiences, ...imported.experiences!.map(e => ({ ...e, start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date) }))]
      }

      if ((imported.skills ?? []).length > 0) {
        const existingNames = new Set(prev.skills.map(s => s.name.toLowerCase()))
        const newSkills = (imported.skills ?? []).filter(s => !existingNames.has(s.name.toLowerCase()))
        merged.skills = [...prev.skills, ...newSkills]
      }

      if ((imported.education ?? []).length > 0) {
        const existingEmpty = prev.education.length === 0 ||
          prev.education.every(e => !e.institution.trim() && !e.field.trim())
        merged.education = existingEmpty
          ? imported.education!.map(e => ({ ...e, start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date) }))
          : [...prev.education, ...imported.education!.map(e => ({ ...e, start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date) }))]
      }

      if ((imported.projects ?? []).length > 0) {
        const existingNames = new Set(prev.projects.map(p => p.name.toLowerCase()))
        const newProjects = (imported.projects ?? []).filter(p => !existingNames.has(p.name.toLowerCase()))
        merged.projects = [...prev.projects, ...newProjects]
      }

      if ((imported.certifications ?? []).length > 0) {
        const existingNames = new Set(prev.certifications.map(c => c.name.toLowerCase()))
        const newCerts = (imported.certifications ?? []).filter(c => !existingNames.has(c.name.toLowerCase()))
        merged.certifications = [...prev.certifications, ...newCerts]
      }

      if ((imported.languages ?? []).length > 0) {
        const existingNames = new Set(prev.languages.map(l => l.name.toLowerCase()))
        const newLangs = (imported.languages ?? []).filter(l => !existingNames.has(l.name.toLowerCase()))
        merged.languages = [...prev.languages, ...newLangs]
      }

      if ((imported.target_jobs ?? []).length > 0) {
        const existingEmpty = prev.target_jobs.every(t => !t.title.trim())
        if (existingEmpty) merged.target_jobs = imported.target_jobs!
      }

      return merged
    })
    // Vai para a primeira seção populada
    const firstPopulated = SECTIONS.find(s => (imported[s.id] as any[])?.length > 0)
    if (firstPopulated) setActiveSection(firstPopulated.id)
  }

  // ── Helpers de update ────────────────────────────────────────────────
  function updateList<T>(key: keyof ProfileData, index: number, field: keyof T, value: any) {
    setData(prev => {
      const list = [...(prev[key] as any[])]
      list[index] = { ...list[index], [field]: value }
      return { ...prev, [key]: list }
    })
  }
  function addItem<T>(key: keyof ProfileData, empty: T) {
    setData(prev => ({ ...prev, [key]: [...(prev[key] as any[]), { ...empty }] }))
  }
  function removeItem(key: keyof ProfileData, index: number) {
    setData(prev => ({ ...prev, [key]: (prev[key] as any[]).filter((_, i) => i !== index) }))
  }

  // ── Salva seção ──────────────────────────────────────────────────────
  async function saveSection(sectionId: SectionId) {
    setSectionState(prev => ({ ...prev, [sectionId]: { saving: true, saved: false, error: '' } }))
    try {
      const token = await getToken()
      const payload = {
        target_jobs: data.target_jobs.filter(t => t.title?.trim()),
        skills: data.skills.filter(s => s.name?.trim()),
        experiences: data.experiences.filter(e => e.job_title?.trim() || e.company?.trim()),
        projects: data.projects.filter(p => p.name?.trim()),
        education: data.education.filter(e => e.institution?.trim() || e.field?.trim()),
        certifications: data.certifications.filter(c => c.name?.trim()),
        languages: data.languages.filter(l => l.name?.trim()),
      }
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/pro-profile/wizard/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.detail || 'Erro ao salvar.')
      setSectionState(prev => ({ ...prev, [sectionId]: { saving: false, saved: true, error: '' } }))
      setTimeout(() => setSectionState(prev => ({ ...prev, [sectionId]: { ...prev[sectionId], saved: false } })), 3000)
    } catch (e: any) {
      setSectionState(prev => ({ ...prev, [sectionId]: { saving: false, saved: false, error: e.message } }))
    }
  }

  function switchSection(id: SectionId) {
    setActiveSection(id); setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sec = sectionState[activeSection]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-gray-500 text-sm">Carregando seu perfil...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modal de importação */}
      {showImport && <ImportCVModal onClose={() => setShowImport(false)} onImport={handleImport} />}

      {/* ── Header ──────────────────────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <span className="font-bold text-white text-lg">EnhancedCV</span>
            <span className="text-white mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white hidden sm:inline">Perfil Profissional</span>
          </Link>
          <div className="flex items-center gap-2">
            {/* Botão de importar CV */}
            <button onClick={() => setShowImport(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg bg-white/15 text-white hover:bg-white/25 transition-all">
              <FileUp className="w-4 h-4 hidden sm:inline" />
              <span className="shrink-0">Importar CV</span>
            </button>
            <button onClick={() => setSidebarOpen(o => !o)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500">
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500">
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Voltar</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6 relative">

        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/30 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside
          className={`
  fixed lg:static top-0 left-0 h-full lg:h-auto
  w-72 lg:w-56 xl:w-64
  bg-white lg:bg-transparent
  shadow-2xl lg:shadow-none
  border-r lg:border-none border-gray-100
  z-20
  transform transition-transform duration-300
  ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
  pt-20 lg:pt-0 px-4 lg:px-0 pb-6 shrink-0
`}
        >

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden absolute top-5 right-4 p-1 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="lg:sticky lg:top-24 flex flex-col gap-3">

            <p className="text-xs pt-4 font-semibold text-gray-400 uppercase tracking-wider px-3">
              Seções
            </p>

            {SECTIONS.map((s) => {

              const count = countItems(data, s.id)
              const isActive = activeSection === s.id
              const isSaved = sectionState[s.id].saved

              return (

                <button
                  key={s.id}
                  onClick={() => switchSection(s.id)}
                  className={`
w-full flex items-center gap-3
px-3 py-2.5
rounded-xl
text-sm
transition-all
group

${isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-gray-600 hover:bg-gray-100 hover:shadow-sm"}
`}
                >

                  <div
                    className={`
flex items-center justify-center
w-7 h-7 rounded-lg
transition-all
${isActive
                        ? "bg-white/20"
                        : "bg-gray-100 group-hover:bg-blue-50"}
`}
                  >
                    <s.icon
                      className={`
w-4 h-4
${isActive
                          ? "text-white"
                          : "text-gray-400 group-hover:text-blue-500"}
`}
                    />
                  </div>

                  <span className="flex-1 font-medium">
                    {s.label}
                  </span>

                  {isSaved && !isActive && (
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                  )}

                  {count > 0 && !isSaved && (
                    <span
                      className={`
text-xs px-1.5 py-0.5 rounded-full
shrink-0
${isActive
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100 text-gray-500"}
`}
                    >
                      {count}
                    </span>
                  )}

                </button>

              )
            })}

            {/* Dica IA */}
            <div className="mt-4 mx-1 p-3 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl">
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-xs font-semibold text-blue-700">
                  Dica da IA
                </span>
              </div>

              <p className="text-xs text-blue-700 leading-relaxed">
                Quanto mais completo seu perfil, melhor será o currículo gerado automaticamente.
              </p>
            </div>

            {/* Importar CV */}
            <div className="lg:hidden mt-2">
              <button
                onClick={() => {
                  setSidebarOpen(false)
                  setShowImport(true)
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
              >
                <FileUp className="w-4 h-4" />
                Importar currículo PDF
              </button>
            </div>

          </div>
        </aside>

        {/* ── Conteúdo principal ──────────────────────────────────── */}
        <main className="flex-1 min-w-0 space-y-4">

          {/* <div className="lg:hidden flex items-center gap-2 text-sm text-gray-500 mb-2">
            {(() => { const s = SECTIONS.find(s => s.id === activeSection)!; return <><s.icon className="w-4 h-4 text-blue-600" /><span className="font-medium text-gray-800">{s.label}</span></> })()}
          </div> */}

          {/* ── Vagas desejadas ── */}
          {activeSection === 'target_jobs' && (
            <SectionWrapper title="Vagas desejadas" subtitle="Quais cargos você está buscando?" icon={Target}>
              {data.target_jobs.map((job, i) => (
                <div key={i} className="card space-y-4 p-4">

                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">
                      Cargo {i + 1}
                    </span>

                    {data.target_jobs.length > 1 && (
                      <button
                        onClick={() => removeItem('target_jobs', i)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Input cargo */}
                  <input
                    className="input-field w-full"
                    placeholder="Ex: Desenvolvedor Python, DevOps Engineer..."
                    value={job.title}
                    onChange={e => updateList('target_jobs', i, 'title', e.target.value)}
                  />

                  {/* Senioridade */}
                  <div>
                    <p className="text-xs font-medium text-gray-500 mb-2">
                      Senioridade
                    </p>

                    <div className="grid grid-cols-2 sm:flex gap-2 sm:gap-3">

                      {SENIORITY_LEVELS.map(s => (

                        <button
                          key={s}
                          onClick={() => updateList('target_jobs', i, 'seniority', s)}
                          className={`
          w-full sm:w-auto
          px-3 py-2
          rounded-lg
          text-xs
          font-medium
          border
          transition-all

          ${job.seniority === s
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-gray-600 border-gray-200 hover:border-blue-400"}
          `}
                        >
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
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('target_jobs')} />
            </SectionWrapper>
          )}

          {/* ── Competências ── */}
          {activeSection === 'skills' && (
            <SectionWrapper title="Competências técnicas" subtitle="Liste suas habilidades por categoria." icon={Wrench}>
              {data.skills.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma habilidade adicionada ainda.</p>}
              <div className="space-y-2">
                {data.skills.map((skill, i) => (
                  <div key={i} className="card grid grid-cols-3 gap-3 items-end py-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Categoria</label>
                      <select className="input-field" value={skill.category} onChange={e => updateList('skills', i, 'category', e.target.value)}>
                        <option value="">Selecione</option>{SKILL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Habilidade</label>
                      <input className="input-field" placeholder="Ex: Python" value={skill.name} onChange={e => updateList('skills', i, 'name', e.target.value)} /></div>
                    <div className="flex gap-2 items-end">
                      <div className="flex-1"><label className="text-xs text-gray-500 mb-1 block">Nível</label>
                        <select className="input-field" value={skill.level} onChange={e => updateList('skills', i, 'level', e.target.value)}>
                          <option value="">—</option>{SKILL_LEVELS.map(l => <option key={l}>{l}</option>)}
                        </select></div>
                      <button onClick={() => removeItem('skills', i)} className="text-gray-300 hover:text-red-500 pb-2 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => addItem('skills', { category: '', name: '', level: '' })}
                className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar habilidade
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('skills')} />
            </SectionWrapper>
          )}

          {/* ── Experiências ── */}
          {activeSection === 'experiences' && (
            <SectionWrapper title="Experiências profissionais" subtitle="Mais recente primeiro." icon={Briefcase}>
              {data.experiences.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma experiência adicionada ainda.</p>}
              {data.experiences.map((exp, i) => (
                <div key={i} className="card space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-700 text-sm">
                      {exp.job_title || exp.company ? `${exp.job_title || '?'} — ${exp.company || '?'}` : `Experiência ${i + 1}`}
                    </span>
                    <button onClick={() => removeItem('experiences', i)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Cargo</label>
                      <input className="input-field" placeholder="Ex: Dev Python" value={exp.job_title} onChange={e => updateList('experiences', i, 'job_title', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Empresa</label>
                      <input className="input-field" placeholder="Ex: Nubank" value={exp.company} onChange={e => updateList('experiences', i, 'company', e.target.value)} /></div>
                  </div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Localização</label>
                    <input className="input-field" placeholder="Ex: São Paulo, SP (Remoto)" value={exp.location} onChange={e => updateList('experiences', i, 'location', e.target.value)} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Início</label>
                      <input type="month" className="input-field" value={exp.start_date} onChange={e => updateList('experiences', i, 'start_date', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Fim</label>
                      <input type="month" className="input-field" value={exp.end_date} disabled={exp.is_current} onChange={e => updateList('experiences', i, 'end_date', e.target.value)} /></div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={exp.is_current} onChange={e => updateList('experiences', i, 'is_current', e.target.checked)} className="w-4 h-4 rounded" /> Emprego atual
                  </label>
                  <div><label className="text-xs text-gray-500 mb-1 block">O que fazia</label>
                    <textarea className="input-field min-h-64 resize-none" rows={3} placeholder="Descreva suas responsabilidades..." value={exp.description} onChange={e => updateList('experiences', i, 'description', e.target.value)} /></div>
                  <div><label className="text-xs text-gray-500 mb-2 block">Conquistas & resultados</label>
                    <AchievementInput values={exp.achievements} onChange={v => updateList('experiences', i, 'achievements', v)} /></div>
                  <div><label className="text-xs text-gray-500 mb-2 block">Tecnologias</label>
                    <TagInput values={exp.technologies} placeholder="Ex: Python, Django..." onChange={v => updateList('experiences', i, 'technologies', v)} /></div>
                </div>
              ))}
              <button onClick={() => addItem('experiences', { ...EMPTY_EXP })} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar experiência
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('experiences')} />
            </SectionWrapper>
          )}

          {/* ── Projetos ── */}
          {activeSection === 'projects' && (
            <SectionWrapper title="Projetos" subtitle="Projetos pessoais, open source ou freelance." icon={FolderGit2}>
              {data.projects.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhum projeto adicionado ainda.</p>}
              {data.projects.map((proj, i) => (
                <div key={i} className="card space-y-3">
                  <div><label className="text-xs text-gray-500 mb-1 block">Nome</label>
                    <div className='flex gap-6 justify-between'>
                      <input className="input-field" placeholder="Ex: EnhancedCV" value={proj.name} onChange={e => updateList('projects', i, 'name', e.target.value)} />
                      <button onClick={() => removeItem('projects', i)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button></div>
                  </div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Descrição</label>
                    <textarea className="input-field min-h-64 resize-none" rows={2} placeholder="O que o projeto faz..." value={proj.description} onChange={e => updateList('projects', i, 'description', e.target.value)} /></div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Link do projeto</label>
                      <input className="input-field" placeholder="https://..." value={proj.url} onChange={e => updateList('projects', i, 'url', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Repositório</label>
                      <input className="input-field" placeholder="https://github.com/..." value={proj.repo_url} onChange={e => updateList('projects', i, 'repo_url', e.target.value)} /></div>
                  </div>
                  <div><label className="text-xs text-gray-500 mb-2 block">Tecnologias</label>
                    <TagInput values={proj.technologies} placeholder="Ex: Next.js, FastAPI..." onChange={v => updateList('projects', i, 'technologies', v)} /></div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={proj.is_ongoing} onChange={e => updateList('projects', i, 'is_ongoing', e.target.checked)} className="w-4 h-4 rounded" /> Em andamento
                  </label>
                </div>
              ))}
              <button onClick={() => addItem('projects', { ...EMPTY_PROJ })} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar projeto
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('projects')} />
            </SectionWrapper>
          )}

          {/* ── Educação ── */}
          {activeSection === 'education' && (
            <SectionWrapper title="Educação" subtitle="Formação acadêmica, cursos e bootcamps." icon={GraduationCap}>
              {data.education.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma formação adicionada ainda.</p>}
              {data.education.map((edu, i) => (
                <div key={i} className="card space-y-3">
                  <div><label className="text-xs text-gray-500 mb-1 block">Instituição</label>
                    <div className='flex gap-4 justify-between'>
                      <input className="input-field" placeholder="Ex: UFRGS, Rocketseat..." value={edu.institution} onChange={e => updateList('education', i, 'institution', e.target.value)} />
                      <button onClick={() => removeItem('education', i)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button></div>

                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Tipo</label>
                      <select className="input-field" value={edu.degree} onChange={e => updateList('education', i, 'degree', e.target.value)}>
                        <option value="">Selecione</option>{DEGREE_TYPES.map(d => <option key={d}>{d}</option>)}
                      </select></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Curso / Área</label>
                      <input className="input-field" placeholder="Ex: Ciência da Computação" value={edu.field} onChange={e => updateList('education', i, 'field', e.target.value)} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Início</label>
                      <input type="month" className="input-field" value={edu.start_date} onChange={e => updateList('education', i, 'start_date', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Conclusão</label>
                      <input type="month" className="input-field" value={edu.end_date} disabled={edu.is_ongoing} onChange={e => updateList('education', i, 'end_date', e.target.value)} /></div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                    <input type="checkbox" checked={edu.is_ongoing} onChange={e => updateList('education', i, 'is_ongoing', e.target.checked)} className="w-4 h-4 rounded" /> Em andamento
                  </label>
                  <div><label className="text-xs text-gray-500 mb-1 block">Sobre</label>
                    <textarea className="input-field min-h-64 resize-none" rows={2} placeholder="Principais disciplinas, foco..." value={edu.description} onChange={e => updateList('education', i, 'description', e.target.value)} /></div>
                </div>
              ))}
              <button onClick={() => addItem('education', { ...EMPTY_EDU })} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar formação
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('education')} />
            </SectionWrapper>
          )}

          {/* ── Certificações ── */}
          {activeSection === 'certifications' && (
            <SectionWrapper title="Certificações" subtitle="Certificações e cursos com certificado." icon={Award}>
              {data.certifications.length === 0 && <p className="text-sm text-gray-400 text-center py-4">Nenhuma certificação adicionada ainda.</p>}
              {data.certifications.map((cert, i) => (
                <div key={i} className="card space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-700 text-sm">{cert.name || `Certificação ${i + 1}`}</span>
                    <button onClick={() => removeItem('certifications', i)} className="text-gray-300 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Nome</label>
                      <input className="input-field" placeholder="Ex: AWS Solutions Architect" value={cert.name} onChange={e => updateList('certifications', i, 'name', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Emitido por</label>
                      <input className="input-field" placeholder="Ex: Amazon, Alura..." value={cert.issuer} onChange={e => updateList('certifications', i, 'issuer', e.target.value)} /></div>
                  </div>
                  <div><label className="text-xs text-gray-500 mb-1 block">Para que serve</label>
                    <input className="input-field" placeholder="Ex: Valida conhecimentos em AWS" value={cert.description} onChange={e => updateList('certifications', i, 'description', e.target.value)} /></div>
                  <div className="grid grid-cols-3 gap-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Ano emitido</label>
                      <input type="number" className="input-field" placeholder="2024" value={cert.issued_year} onChange={e => updateList('certifications', i, 'issued_year', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Expira em</label>
                      <input type="number" className="input-field" placeholder="2027" value={cert.expiry_year} onChange={e => updateList('certifications', i, 'expiry_year', e.target.value)} /></div>
                    <div><label className="text-xs text-gray-500 mb-1 block">Link</label>
                      <input className="input-field" placeholder="https://..." value={cert.url} onChange={e => updateList('certifications', i, 'url', e.target.value)} /></div>
                  </div>
                </div>
              ))}
              <button onClick={() => addItem('certifications', { ...EMPTY_CERT })} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar certificação
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('certifications')} />
            </SectionWrapper>
          )}

          {/* ── Idiomas ── */}
          {activeSection === 'languages' && (
            <SectionWrapper title="Idiomas" subtitle="Idiomas que você domina e nível de fluência." icon={Languages}>
              <div className="space-y-2">
                {data.languages.map((lang, i) => (
                  <div key={i} className="card grid grid-cols-2 gap-3 items-end py-3">
                    <div><label className="text-xs text-gray-500 mb-1 block">Idioma</label>
                      <input className="input-field" placeholder="Ex: Inglês" value={lang.name} onChange={e => updateList('languages', i, 'name', e.target.value)} /></div>
                    <div className="flex gap-2 items-end">
                      <div className="flex-1"><label className="text-xs text-gray-500 mb-1 block">Nível</label>
                        <select className="input-field" value={lang.level} onChange={e => updateList('languages', i, 'level', e.target.value)}>
                          <option value="">Selecione</option>{LANGUAGE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                        </select></div>
                      {i > 0 && <button onClick={() => removeItem('languages', i)} className="text-gray-300 hover:text-red-500 pb-2 transition-colors"><Trash2 className="w-4 h-4" /></button>}
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => addItem('languages', { name: '', level: '' })} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
                <Plus className="w-4 h-4" /> Adicionar idioma
              </button>
              <SaveBar saving={sec.saving} saved={sec.saved} error={sec.error} onSave={() => saveSection('languages')} />
            </SectionWrapper>
          )}
        </main>
      </div>
    </div>
  )
}

function SectionWrapper({ title, subtitle, icon: Icon, children }: { title: string; subtitle: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500 text-sm mt-0.5">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

export default function ProProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><Loader2 className="w-8 h-8 text-blue-600 animate-spin" /></div>}>
      <ProProfileContent />
    </Suspense>
  )
}
