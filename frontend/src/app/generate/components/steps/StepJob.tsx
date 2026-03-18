// ── components/steps/StepJob.tsx ─────────────────────────────────────────
// Step 3 do wizard: formulário de descrição da vaga.

import { User, FileText, Sparkles, ChevronLeft } from 'lucide-react'
import type { Source, CVFile } from '../../types'
import { PLATFORMS } from '../../constants'

type Props = {
  source:           Source
  selectedCV:       CVFile | null
  jobDescription:   string
  jobTitle:         string
  company:          string
  platform:         string
  onJobDescription: (v: string) => void
  onJobTitle:       (v: string) => void
  onCompany:        (v: string) => void
  onPlatform:       (v: string) => void
  onGenerate:       () => void
  onBack:           () => void
}

export function StepJob({
  source, selectedCV,
  jobDescription, jobTitle, company, platform,
  onJobDescription, onJobTitle, onCompany, onPlatform,
  onGenerate, onBack,
}: Props) {
  // Badge mostrando qual fonte está ativa
  const sourceBadge = {
    profile: { icon: User,      label: 'Perfil',           cls: 'bg-blue-50 border-blue-200 text-blue-700' },
    pdf:     { icon: FileText,  label: selectedCV?.file_name ?? 'PDF', cls: 'bg-gray-50 border-gray-200 text-gray-700' },
    both:    { icon: Sparkles,  label: 'Perfil + PDF',     cls: 'bg-purple-50 border-purple-200 text-purple-700' },
  }[source]

  const BadgeIcon = sourceBadge.icon

  return (
    <div className="space-y-5">
      {/* Cabeçalho + badge de fonte */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Descreva a vaga</h1>
          <p className="text-gray-500 text-sm mt-1">Cole a descrição completa para melhores resultados.</p>
        </div>
        <div className={`hidden sm:flex shrink-0 items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border ${sourceBadge.cls}`}>
          <BadgeIcon className="w-3.5 h-3.5" />
          <span className="truncate max-w-[120px]">{sourceBadge.label}</span>
        </div>
      </div>

      {/* Título + Empresa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Título da vaga</label>
          <input className="input-field" placeholder="Ex: Dev Python"
            value={jobTitle} onChange={e => onJobTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
          <input className="input-field" placeholder="Ex: Nubank"
            value={company} onChange={e => onCompany(e.target.value)} />
        </div>
      </div>

      {/* Plataforma */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Plataforma</label>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map(p => (
            <button
              key={p}
              onClick={() => onPlatform(platform === p ? '' : p)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition-all
                ${platform === p
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}
              `}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Descrição */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descrição completa <span className="text-red-500">*</span>
        </label>
        <textarea
          className="input-field resize-none" rows={10}
          placeholder="Cole aqui os requisitos, responsabilidades, tecnologias exigidas..."
          value={jobDescription}
          onChange={e => onJobDescription(e.target.value)}
        />
        <p className="text-xs text-gray-400 mt-1">{jobDescription.length} caracteres</p>
      </div>

      {/* Ações */}
      <div className="flex gap-3">
        <button onClick={onBack} className="btn-secondary flex items-center gap-2 shrink-0">
          <ChevronLeft className="w-4 h-4" /> Voltar
        </button>
        <button
          onClick={onGenerate}
          disabled={!jobDescription.trim()}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" /> Gerar CV otimizado
        </button>
      </div>
    </div>
  )
}
