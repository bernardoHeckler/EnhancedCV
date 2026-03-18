// ── components/LinksCard.tsx ──────────────────────────────────────────────
// Card de links profissionais (LinkedIn, GitHub, Portfólio, Blog)
// mais seção de "outros links" com CRUD inline.

import { Plus, X } from 'lucide-react'
import { LINK_FIELDS } from '../constants'
import type { ProfileForm, OtherLink } from '../types'

type Props = {
  form:             ProfileForm
  onFieldChange:    (key: keyof ProfileForm, value: string) => void
  onAddOtherLink:   () => void
  onRemoveOtherLink:(i: number) => void
  onUpdateOtherLink:(i: number, field: keyof OtherLink, val: string) => void
}

export function LinksCard({
  form, onFieldChange, onAddOtherLink, onRemoveOtherLink, onUpdateOtherLink,
}: Props) {
  return (
    <div className="card space-y-4">
      <h2 className="font-semibold text-gray-800">Links profissionais</h2>

      {/* Links fixos (LinkedIn, GitHub, etc.) */}
      {LINK_FIELDS.map(({ label, key, icon: Icon, iconClass, placeholder }) => (
        <div key={label}>
          <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1.5 block">
            <Icon className={`w-3.5 h-3.5 ${iconClass}`} /> {label}
          </label>
          <input
            className="input-field"
            value={form[key] as string}
            onChange={e => onFieldChange(key, e.target.value)}
            placeholder={placeholder}
          />
        </div>
      ))}

      {/* Outros links */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-gray-600">Outros links</label>
          <button
            onClick={onAddOtherLink}
            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> Adicionar
          </button>
        </div>

        {form.otherLinks.map((l, i) => (
          <div key={i} className="flex gap-2">
            <input
              className="input-field w-24 sm:w-28 text-sm flex-shrink-0"
              placeholder="Label"
              value={l.label}
              onChange={e => onUpdateOtherLink(i, 'label', e.target.value)}
            />
            <input
              className="input-field flex-1 text-sm min-w-0"
              placeholder="https://..."
              value={l.url}
              onChange={e => onUpdateOtherLink(i, 'url', e.target.value)}
            />
            <button
              onClick={() => onRemoveOtherLink(i)}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
