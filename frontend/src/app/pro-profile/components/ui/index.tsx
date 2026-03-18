// ── components/ui/index.tsx ───────────────────────────────────────────────
// Componentes de UI reutilizáveis dentro da rota /pro-profile.
// Agrupados num único arquivo por serem pequenos e sempre importados juntos.
//
// Se algum crescer ou for usado em outra rota, extraia para src/components/.

import { useState } from 'react'
import { Plus, X, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import type { ComponentType } from 'react'

// ── TagInput ──────────────────────────────────────────────────────────────
// Input de tags com pill removível. Pressionar Enter adiciona a tag.
export function TagInput({
  values, onChange, placeholder,
}: {
  values: string[]
  onChange: (v: string[]) => void
  placeholder: string
}) {
  const [input, setInput] = useState('')

  function add() {
    const v = input.trim()
    if (v && !values.includes(v)) onChange([...values, v])
    setInput('')
  }

  return (
    <div>
      <div className="flex gap-2 mb-2">
        <input
          className="input-field flex-1"
          placeholder={placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
        />
        <button type="button" onClick={add} className="btn-secondary px-3 py-2">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {values.map((v, i) => (
          <span key={i} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-xs px-2.5 py-1 rounded-full">
            {v}
            <button onClick={() => onChange(values.filter((_, idx) => idx !== i))}>
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
    </div>
  )
}

// ── AchievementInput ──────────────────────────────────────────────────────
// Input de conquistas com lista de bullets removíveis.
export function AchievementInput({
  values, onChange,
}: {
  values: string[]
  onChange: (v: string[]) => void
}) {
  const [input, setInput] = useState('')

  function add() {
    const v = input.trim()
    if (v) { onChange([...values, v]); setInput('') }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          className="input-field flex-1"
          placeholder="Ex: Reduziu o tempo de deploy em 40%"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
        />
        <button type="button" onClick={add} className="btn-secondary px-3 py-2">
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <div className="space-y-1">
        {values.map((v, i) => (
          <div key={i} className="flex items-start gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm">
            <span className="text-blue-500 mt-0.5 shrink-0">•</span>
            <span className="flex-1 text-gray-700">{v}</span>
            <button onClick={() => onChange(values.filter((_, idx) => idx !== i))}>
              <X className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── SaveBar ───────────────────────────────────────────────────────────────
// Barra de salvar no rodapé de cada seção com feedback visual.
export function SaveBar({
  saving, saved, error, onSave,
}: {
  saving: boolean
  saved: boolean
  error: string
  onSave: () => void
}) {
  return (
    <div className="flex items-center justify-between pt-5 mt-5 border-t border-gray-100">
      <div className="text-sm">
        {error && (
          <span className="flex items-center gap-1.5 text-red-600">
            <AlertCircle className="w-4 h-4" />{error}
          </span>
        )}
        {saved && !error && (
          <span className="flex items-center gap-1.5 text-green-600">
            <CheckCircle2 className="w-4 h-4" /> Salvo com sucesso!
          </span>
        )}
      </div>
      <button
        onClick={onSave}
        disabled={saving}
        className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Salvando...' : 'Salvar seção'}
      </button>
    </div>
  )
}

// ── SectionWrapper ────────────────────────────────────────────────────────
// Layout padrão de seção: ícone + título + subtítulo + conteúdo.
export function SectionWrapper({
  title, subtitle, icon: Icon, children,
}: {
  title: string
  subtitle: string
  icon: ComponentType<{ className?: string }>
  children: React.ReactNode
}) {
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
