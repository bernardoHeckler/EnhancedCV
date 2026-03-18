// ── constants/index.ts ────────────────────────────────────────────────────
// Configuração estática das colunas do Kanban.
//
// Cada coluna define seu visual completo (cores de header, tags, dot, border).
// Alterar a ordem aqui muda a ordem de renderização no board.

import type { AppStatus } from '../types'

export type ColumnConfig = {
  id:         AppStatus
  label:      string
  headerBg:   string   // fundo do header da coluna
  headerText: string   // cor do texto/ícones no header
  tagBg:      string   // fundo do badge de plataforma no card
  tagText:    string   // texto do badge de plataforma no card
  dot:        string   // bolinha colorida nos stat pills
  border:     string   // borda do card (reservada para uso futuro)
}

export const COLUMNS: ColumnConfig[] = [
  {
    id:         'applied',
    label:      'Aplicado',
    headerBg:   'bg-blue-600',
    headerText: 'text-white',
    tagBg:      'bg-blue-50',
    tagText:    'text-blue-700',
    dot:        'bg-blue-500',
    border:     'border-blue-100',
  },
  {
    id:         'interview',
    label:      'Entrevista',
    headerBg:   'bg-amber-500',
    headerText: 'text-white',
    tagBg:      'bg-amber-50',
    tagText:    'text-amber-700',
    dot:        'bg-amber-400',
    border:     'border-amber-100',
  },
  {
    id:         'offer',
    label:      'Oferta',
    headerBg:   'bg-green-500',
    headerText: 'text-white',
    tagBg:      'bg-green-50',
    tagText:    'text-green-700',
    dot:        'bg-green-500',
    border:     'border-green-100',
  },
  {
    id:         'rejected',
    label:      'Rejeitado',
    headerBg:   'bg-gray-400',
    headerText: 'text-white',
    tagBg:      'bg-gray-100',
    tagText:    'text-gray-500',
    dot:        'bg-gray-400',
    border:     'border-gray-100',
  },
]

// Campos do formulário de edição inline no modal
export const EDIT_FIELDS = [
  { label: 'Cargo *',           key: 'job_title',   type: 'text' },
  { label: 'Empresa',           key: 'company',     type: 'text' },
  { label: 'Link da vaga',      key: 'job_url',     type: 'text' },
  { label: 'Data de aplicação', key: 'applied_at',  type: 'date' },
] as const
