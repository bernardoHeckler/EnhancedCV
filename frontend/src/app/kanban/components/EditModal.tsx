// ── components/EditModal.tsx ──────────────────────────────────────────────
// Modal de edição de candidatura.
// Bottom sheet em mobile / dialog centralizado em desktop.

import { Loader2, Check } from 'lucide-react'
import { EDIT_FIELDS } from '../constants'
import type { Application } from '../types'

type Props = {
  app:       Application
  form:      Partial<Application>
  saving:    boolean
  onChange:  (key: string, value: string) => void
  onSave:    () => void
  onClose:   () => void
}

export function EditModal({ app, form, saving, onChange, onSave, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onPointerDown={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl
                   shadow-2xl p-5 space-y-3 z-10 max-h-[90vh] overflow-y-auto"
        onPointerDown={e => e.stopPropagation()}
      >
        {/* Drag handle — mobile */}
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-1 sm:hidden" />
        <h3 className="font-bold text-gray-900">Editar candidatura</h3>

        {/* Campos dinâmicos */}
        {EDIT_FIELDS.map(({ label, key, type }) => (
          <div key={key}>
            <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
            <input
              type={type}
              className="input-field"
              value={(form as any)[key]?.split?.('T')?.[0] ?? (form as any)[key] ?? ''}
              onChange={e => onChange(key, e.target.value)}
            />
          </div>
        ))}

        {/* Notas */}
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Notas</label>
          <textarea
            className="input-field resize-none" rows={3}
            value={form.notes || ''}
            onChange={e => onChange('notes', e.target.value)}
          />
        </div>

        {/* Ações */}
        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button
            onClick={onSave}
            disabled={saving}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {saving
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Check className="w-4 h-4" />
            }
            Salvar
          </button>
        </div>
      </div>
    </div>
  )
}
