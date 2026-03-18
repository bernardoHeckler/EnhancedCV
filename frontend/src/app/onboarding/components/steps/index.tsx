// ── components/steps/index.tsx ────────────────────────────────────────────
// Os 4 steps do wizard de onboarding.
// Todos seguem o mesmo contrato: recebem form, setField e prefilled via props.
// Agrupados por serem pequenos e sempre importados juntos.

import { Plus, Trash2 } from 'lucide-react'
import { Input, AutoBadge } from '../ui'
import { JOB_TYPES, STATES_BR, LINK_FIELDS } from '../../constants'
import type { FormData, PrefilledKeys } from '../../types'

type StepProps = {
  form:      FormData
  setField:  <K extends keyof FormData>(field: K, value: FormData[K]) => void
  prefilled: PrefilledKeys
}

// ── Step 1: Identificação ─────────────────────────────────────────────────
export function StepIdentification({ form, setField, prefilled }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-gray-900">Identificação</h2>
        <p className="text-sm text-gray-500 mt-1">Esses dados aparecem no cabeçalho do seu currículo.</p>
      </div>
      <div>
        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
          Nome completo <span className="text-red-500">*</span>
          {prefilled.has('full_name') && <AutoBadge />}
        </label>
        <Input
          placeholder="Ex: Maria Silva"
          value={form.full_name}
          onChange={e => setField('full_name', e.target.value)}
          autoFocus={!prefilled.has('full_name')}
        />
        {form.full_name.length > 0 && form.full_name.trim().length < 2 && (
          <p className="text-xs text-red-500 mt-1">Nome muito curto.</p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone / WhatsApp</label>
        <Input
          placeholder="Ex: +55 11 99999-9999"
          value={form.phone}
          onChange={e => setField('phone', e.target.value)}
        />
      </div>
    </div>
  )
}

// ── Step 2: Localização ───────────────────────────────────────────────────
export function StepLocation({ form, setField, prefilled }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-gray-900">Localização</h2>
        <p className="text-sm text-gray-500 mt-1">Usado no cabeçalho do CV e para filtros de vaga.</p>
      </div>
      <div>
        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
          Cidade {prefilled.has('city') && <AutoBadge />}
        </label>
        <Input
          placeholder="Ex: São Paulo"
          value={form.city}
          onChange={e => setField('city', e.target.value)}
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Estado</label>
          <select
            value={form.state}
            onChange={e => setField('state', e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white text-gray-900
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          >
            <option value="">Selecione</option>
            {STATES_BR.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">País</label>
          <Input
            placeholder="Brasil"
            value={form.country}
            onChange={e => setField('country', e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}

// ── Step 3: Tipo de vaga ──────────────────────────────────────────────────
type StepJobTypeProps = StepProps & { toggleJobType: (t: string) => void }

export function StepJobType({ form, toggleJobType }: StepJobTypeProps) {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-gray-900">Tipo de vaga</h2>
        <p className="text-sm text-gray-500 mt-1">Selecione todos que se aplicam. Ajuda a IA a adaptar o tom do CV.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {JOB_TYPES.map(t => (
          <button
            key={t}
            type="button"
            onClick={() => toggleJobType(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all active:scale-95
              ${form.job_type.includes(t)
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400 hover:text-blue-600'}`}
          >
            {t}
          </button>
        ))}
      </div>
      {form.job_type.length === 0 && (
        <p className="text-xs text-red-500">Selecione pelo menos um tipo.</p>
      )}
    </div>
  )
}

// ── Step 4: Links profissionais ───────────────────────────────────────────
export function StepLinks({ form, setField, prefilled }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-gray-900">Links profissionais</h2>
        <p className="text-sm text-gray-500 mt-1">Aparecem automaticamente no CV. Tudo opcional.</p>
      </div>

      {/* Links fixos */}
      {LINK_FIELDS.map(({ field, label, placeholder }) => (
        <div key={field}>
          <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
            {label} {prefilled.has(field) && <AutoBadge />}
          </label>
          <Input
            placeholder={placeholder}
            value={form[field]}
            onChange={e => setField(field, e.target.value)}
          />
        </div>
      ))}

      {/* Outros links */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">Outros links</label>
          <button
            type="button"
            onClick={() => setField('other_links', [...form.other_links, { label: '', url: '' }])}
            className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-medium"
          >
            <Plus className="w-3 h-3" /> Adicionar
          </button>
        </div>

        {form.other_links.map((lnk, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <Input
              className="!w-28"
              placeholder="Label"
              value={lnk.label}
              onChange={e => {
                const l = [...form.other_links]
                l[i] = { ...l[i], label: e.target.value }
                setField('other_links', l)
              }}
            />
            <Input
              placeholder="https://..."
              value={lnk.url}
              onChange={e => {
                const l = [...form.other_links]
                l[i] = { ...l[i], url: e.target.value }
                setField('other_links', l)
              }}
            />
            <button
              type="button"
              onClick={() => setField('other_links', form.other_links.filter((_, idx) => idx !== i))}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
