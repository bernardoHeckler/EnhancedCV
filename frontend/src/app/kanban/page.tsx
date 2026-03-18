'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /kanban.
// Responsabilidade ÚNICA: conectar os dois hooks (useKanban + useDrag)
// e montar o board com as colunas e modais.

import Link from 'next/link'
import { ChevronLeft, FileText, Loader2, AlertCircle, X } from 'lucide-react'

import { useKanban }      from './hooks/useKanban'
import { useDrag }        from './hooks/useDrag'
import { COLUMNS }        from './constants'
import { StatPills }      from './components/StatPills'
import { KanbanColumn }   from './components/KanbanColumn'
import { EditModal }      from './components/EditModal'
import { MoveModal }      from './components/MoveModal'
import { emptyForm }      from './types'

export default function KanbanPage() {
  const k = useKanban()

  // useDrag é independente — recebe apenas o callback de drop
  const { handlePointerDown, dragOverCol } = useDrag({
    onDrop: k.handleDrop,
  })

  if (k.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <span className="font-bold text-white hidden sm:inline">EnhancedCV</span>
            <span className="text-blue-300 mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white font-medium">Candidaturas</span>
            {k.apps.length > 0 && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full ml-1">
                {k.apps.length}
              </span>
            )}
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500 transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      {/* Pills de contagem por coluna */}
      <StatPills apps={k.apps} />

      {/* Erro dismissível */}
      {k.error && (
        <div className="max-w-7xl mx-auto px-4 pt-3">
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {k.error}
            <button onClick={() => k.setError('')} className="ml-auto p-0.5 hover:bg-red-100 rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Board — 4 colunas desktop / empilhado mobile */}
      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {COLUMNS.map(col => (
            <KanbanColumn
              key={col.id}
              col={col}
              cards={k.colApps(col.id)}
              isOver={dragOverCol === col.id}
              addingTo={k.addingTo}
              form={k.form}
              saving={k.saving}
              onSetForm={k.setForm}
              onStartAdd={() => { k.setAddingTo(col.id); k.setForm(emptyForm()) }}
              onCancelAdd={() => { k.setAddingTo(null); k.setForm(emptyForm()) }}
              onConfirmAdd={k.handleAdd}
              onEdit={app => { k.setEditingApp(app); k.setEditForm(app) }}
              onMove={k.setMovingApp}
              onDelete={k.handleDelete}
              onPointerDown={handlePointerDown}
            />
          ))}
        </div>
      </div>

      {/* Empty state */}
      {k.apps.length === 0 && (
        <div className="text-center py-16 px-4">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-gray-700 font-semibold text-lg">Nenhuma candidatura ainda</p>
          <p className="text-gray-400 text-sm mt-1">
            Clique no <strong>+</strong> em qualquer coluna para começar.
          </p>
        </div>
      )}

      {/* Modal de edição */}
      {k.editingApp && (
        <EditModal
          app={k.editingApp}
          form={k.editForm}
          saving={k.editSaving}
          onChange={(key, value) => k.setEditForm(f => ({ ...f, [key]: value }))}
          onSave={k.handleEditSave}
          onClose={() => k.setEditingApp(null)}
        />
      )}

      {/* Modal de mover */}
      {k.movingApp && (
        <MoveModal
          app={k.movingApp}
          onMoveTo={k.handleMoveTo}
          onClose={() => k.setMovingApp(null)}
        />
      )}
    </div>
  )
}
