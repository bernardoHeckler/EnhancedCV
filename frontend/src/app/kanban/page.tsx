'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import {
  ChevronLeft, Plus, X, Loader2, AlertCircle, GripVertical,
  ExternalLink, FileText, Calendar, Building2, Pencil, Check,
  Trash2, ArrowRight, MoreVertical
} from 'lucide-react'

// ── Types ─────────────────────────────────────────────────────────────────
type AppStatus = 'applied' | 'interview' | 'offer' | 'rejected'
type Application = {
  id: string; job_title: string; company?: string; platform?: string
  job_url?: string; status: AppStatus; notes?: string
  applied_at?: string; position: number; cv_id?: string
}
type NewCardForm = {
  job_title: string; company: string; job_url: string
  notes: string; applied_at: string
}

// ── Column config — inspired by the kit's colored pill headers ────────────
const COLUMNS: {
  id: AppStatus; label: string
  headerBg: string; headerText: string
  tagBg: string; tagText: string
  dot: string; border: string
}[] = [
  {
    id: 'applied',
    label: 'Aplicado',
    headerBg:  'bg-blue-600',
    headerText:'text-white',
    tagBg:     'bg-blue-50',
    tagText:   'text-blue-700',
    dot:       'bg-blue-500',
    border:    'border-blue-100',
  },
  {
    id: 'interview',
    label: 'Entrevista',
    headerBg:  'bg-amber-500',
    headerText:'text-white',
    tagBg:     'bg-amber-50',
    tagText:   'text-amber-700',
    dot:       'bg-amber-400',
    border:    'border-amber-100',
  },
  {
    id: 'offer',
    label: 'Oferta',
    headerBg:  'bg-green-500',
    headerText:'text-white',
    tagBg:     'bg-green-50',
    tagText:   'text-green-700',
    dot:       'bg-green-500',
    border:    'border-green-100',
  },
  {
    id: 'rejected',
    label: 'Rejeitado',
    headerBg:  'bg-gray-400',
    headerText:'text-white',
    tagBg:     'bg-gray-100',
    tagText:   'text-gray-500',
    dot:       'bg-gray-400',
    border:    'border-gray-100',
  },
]

const emptyForm = (): NewCardForm => ({
  job_title: '', company: '', job_url: '', notes: '',
  applied_at: new Date().toISOString().split('T')[0],
})

// ── Ghost for drag ────────────────────────────────────────────────────────
function createGhost(el: HTMLElement): HTMLElement {
  const ghost = el.cloneNode(true) as HTMLElement
  ghost.style.cssText = `
    position:fixed;top:-9999px;left:-9999px;
    width:${el.offsetWidth}px;opacity:0.92;pointer-events:none;z-index:9999;
    transform:rotate(1.5deg) scale(1.03);
    box-shadow:0 24px 48px rgba(0,0,0,0.16);border-radius:16px;background:white;
  `
  document.body.appendChild(ghost)
  return ghost
}

// ── KanbanCard ────────────────────────────────────────────────────────────
function KanbanCard({
  app, col, onEdit, onMove, onDelete, onPointerDown,
}: {
  app: Application
  col: typeof COLUMNS[0]
  onEdit: () => void
  onMove: () => void
  onDelete: () => void
  onPointerDown: (e: React.PointerEvent, id: string) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div
      data-card-id={app.id}
      onPointerDown={e => onPointerDown(e, app.id)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm
                 hover:shadow-md hover:border-gray-200
                 transition-all duration-200 select-none
                 cursor-grab active:cursor-grabbing touch-none"
    >
      <div className="p-4">
        {/* Tag row — platform or default status tag */}
        <div className="flex items-center justify-between mb-2">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.tagBg} ${col.tagText}`}>
            {app.platform || col.label}
          </span>
          {/* ⋮ menu */}
          <div className="relative" onPointerDown={e => e.stopPropagation()}>
            <button
              onClick={e => { e.stopPropagation(); setMenuOpen(o => !o) }}
              className="p-1 text-gray-300 hover:text-gray-500 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>
            {menuOpen && (
              <div
                className="absolute right-0 top-7 z-50 bg-white border border-gray-100
                           rounded-xl shadow-lg py-1 min-w-36 overflow-hidden"
                onPointerDown={e => e.stopPropagation()}
              >
                <button onClick={() => { onEdit(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <Pencil className="w-3.5 h-3.5 text-gray-400" /> Editar
                </button>
                <button onClick={() => { onMove(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                  <ArrowRight className="w-3.5 h-3.5 text-gray-400" /> Mover para...
                </button>
                <div className="h-px bg-gray-100 mx-2 my-0.5" />
                <button onClick={() => { onDelete(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-500 hover:bg-red-50">
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <p className="text-sm font-bold text-gray-900 leading-snug mb-3">{app.job_title}</p>

        {/* Notes preview */}
        {app.notes && (
          <p className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed">{app.notes}</p>
        )}

        {/* Footer metadata */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-50">
          <div className="flex items-center gap-2 min-w-0">
            {app.company && (
              <span className="text-xs text-gray-400 flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3 shrink-0" />
                <span className="truncate">{app.company}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {app.applied_at && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(app.applied_at + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
              </span>
            )}
            {app.job_url && (
              <a
                href={app.job_url}
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={e => e.stopPropagation()}
                className="text-blue-400 hover:text-blue-600 transition-colors"
                title="Ver vaga"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────
export default function KanbanPage() {
  const router = useRouter()
  const [apps, setApps]             = useState<Application[]>([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState('')
  const [addingTo, setAddingTo]     = useState<AppStatus | null>(null)
  const [form, setForm]             = useState<NewCardForm>(emptyForm())
  const [saving, setSaving]         = useState(false)
  const [editingApp, setEditingApp] = useState<Application | null>(null)
  const [editForm, setEditForm]     = useState<Partial<Application>>({})
  const [editSaving, setEditSaving] = useState(false)
  const [movingApp, setMovingApp]   = useState<Application | null>(null)
  const [dragOverCol, setDragOverCol] = useState<AppStatus | null>(null)

  // Drag refs
  const ghostRef      = useRef<HTMLElement | null>(null)
  const dragIdRef     = useRef<string | null>(null)
  const dragOriginRef = useRef<{ x: number; y: number } | null>(null)
  const isDragging    = useRef(false)

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    return session.access_token
  }

  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) setApps(await res.json())
      } catch (e: any) { setError(e.message) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  function colApps(status: AppStatus) {
    return apps.filter(a => a.status === status).sort((a, b) => a.position - b.position)
  }

  // ── Pointer drag ──────────────────────────────────────────────────────
  const handlePointerDown = useCallback((e: React.PointerEvent, id: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    dragIdRef.current    = id
    dragOriginRef.current = { x: e.clientX, y: e.clientY }
    isDragging.current   = false
  }, [])

  useEffect(() => {
    function onPointerMove(e: PointerEvent) {
      if (!dragIdRef.current || !dragOriginRef.current) return
      const dx = Math.abs(e.clientX - dragOriginRef.current.x)
      const dy = Math.abs(e.clientY - dragOriginRef.current.y)
      if (!isDragging.current && (dx > 8 || dy > 8)) {
        isDragging.current = true
        const el = document.querySelector(`[data-card-id="${dragIdRef.current}"]`) as HTMLElement
        if (el) ghostRef.current = createGhost(el)
      }
      if (!isDragging.current) return
      if (ghostRef.current) {
        ghostRef.current.style.top  = `${e.clientY - 30}px`
        ghostRef.current.style.left = `${e.clientX - 100}px`
      }
      const under = document.elementFromPoint(e.clientX, e.clientY)
      const colId = under?.closest('[data-col-id]')?.getAttribute('data-col-id') as AppStatus | null
      setDragOverCol(colId)
    }

    async function onPointerUp(e: PointerEvent) {
      const id = dragIdRef.current
      dragIdRef.current = null; dragOriginRef.current = null
      if (ghostRef.current) { ghostRef.current.remove(); ghostRef.current = null }
      if (!isDragging.current || !id) { isDragging.current = false; setDragOverCol(null); return }
      isDragging.current = false
      const under = document.elementFromPoint(e.clientX, e.clientY)
      const targetStatus = under?.closest('[data-col-id]')?.getAttribute('data-col-id') as AppStatus | null
      setDragOverCol(null)
      if (!targetStatus) return
      const app = apps.find(a => a.id === id)
      if (!app || app.status === targetStatus) return
      setApps(prev => prev.map(a => a.id === id ? { ...a, status: targetStatus } : a))
      try {
        const token = await getToken()
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${id}/move`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status: targetStatus, position: 0 }),
        })
      } catch (e: any) {
        setError(e.message)
        setApps(prev => prev.map(a => a.id === id ? { ...a, status: app.status } : a))
      }
    }

    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [apps])

  // ── CRUD ─────────────────────────────────────────────────────────────
  async function handleAdd() {
    if (!form.job_title.trim() || !addingTo) return
    setSaving(true)
    try {
      const token = await getToken()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, status: addingTo }),
      })
      const created = await res.json()
      if (!res.ok) throw new Error(created.detail)
      setApps(prev => [...prev, created])
      setAddingTo(null); setForm(emptyForm())
    } catch (e: any) { setError(e.message) }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    try {
      const token = await getToken()
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${id}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
      })
      setApps(prev => prev.filter(a => a.id !== id))
    } catch (e: any) { setError(e.message) }
  }

  async function handleEditSave() {
    if (!editingApp) return
    setEditSaving(true)
    try {
      const token = await getToken()
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${editingApp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(editForm),
      })
      const updated = await res.json()
      if (!res.ok) throw new Error(updated.detail)
      setApps(prev => prev.map(a => a.id === editingApp.id ? { ...a, ...editForm } : a))
      setEditingApp(null)
    } catch (e: any) { setError(e.message) }
    finally { setEditSaving(false) }
  }

  async function handleMoveTo(app: Application, targetStatus: AppStatus) {
    setMovingApp(null)
    if (app.status === targetStatus) return
    setApps(prev => prev.map(a => a.id === app.id ? { ...a, status: targetStatus } : a))
    try {
      const token = await getToken()
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${app.id}/move`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: targetStatus, position: 0 }),
      })
    } catch (e: any) {
      setError(e.message)
      setApps(prev => prev.map(a => a.id === app.id ? { ...a, status: app.status } : a))
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <Loader2 className="w-7 h-7 text-blue-600 animate-spin" />
    </div>
  )

  const total = apps.length

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-4 sm:px-6 py-4 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
              <FileText className="w-4 h-4 text-blue-600" />
            </div>
            <span className="font-bold text-white hidden sm:inline">EnhancedCV</span>
            <span className="text-blue-300 mx-1 hidden sm:inline">·</span>
            <span className="text-sm text-white font-medium">Candidaturas</span>
            {total > 0 && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full ml-1">{total}</span>
            )}
          </Link>
          <Link href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg text-blue-100 hover:text-white hover:bg-blue-500 transition-all">
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
        </div>
      </header>

      {/* ── Stat pills (mobile top bar) ─────────────── */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
          {COLUMNS.map(col => {
            const count = colApps(col.id).length
            return (
              <div key={col.id}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-100 bg-gray-50 shrink-0">
                <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                <span className="text-xs text-gray-600 font-medium">{col.label}</span>
                <span className="text-xs font-bold text-gray-900">{count}</span>
              </div>
            )
          })}
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-4 pt-3">
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />{error}
            <button onClick={() => setError('')} className="ml-auto p-0.5 hover:bg-red-100 rounded">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Board ─────────────────────────────────────
          Desktop: 4 colunas lado a lado
          Mobile:  colunas empilhadas (padrão do kit de referência)
      ──────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          {COLUMNS.map(col => {
            const cards  = colApps(col.id)
            const isOver = dragOverCol === col.id

            return (
              <div
                key={col.id}
                data-col-id={col.id}
                className={`flex flex-col gap-3 transition-all duration-150 rounded-2xl
                  ${isOver ? 'ring-2 ring-offset-2 ring-blue-400' : ''}`}
              >
                {/* ── Column header — full colored pill (like the kit) ── */}
                <div className={`flex items-center justify-between px-4 py-3 rounded-2xl ${col.headerBg} shadow-sm`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center
                      bg-white/25 ${col.headerText}`}>
                      {cards.length}
                    </span>
                    <span className={`text-sm font-bold ${col.headerText}`}>{col.label}</span>
                  </div>
                  <button
                    onClick={() => { setAddingTo(col.id); setForm(emptyForm()) }}
                    className={`w-7 h-7 rounded-full flex items-center justify-center
                      bg-white/20 hover:bg-white/35 transition-colors ${col.headerText}`}
                    title="Adicionar candidatura"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Drop indicator */}
                {isOver && (
                  <div className={`h-1 rounded-full ${col.dot} opacity-50 animate-pulse mx-2`} />
                )}

                {/* ── Cards ── */}
                <div className="flex flex-col gap-2.5 min-h-8">
                  {cards.map(app => (
                    <KanbanCard
                      key={app.id}
                      app={app}
                      col={col}
                      onEdit={() => { setEditingApp(app); setEditForm(app) }}
                      onMove={() => setMovingApp(app)}
                      onDelete={() => handleDelete(app.id)}
                      onPointerDown={handlePointerDown}
                    />
                  ))}
                </div>

                {/* ── Inline add form ── */}
                {addingTo === col.id ? (
                  <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-2.5 shadow-sm"
                    onPointerDown={e => e.stopPropagation()}>
                    <p className="text-xs font-semibold text-gray-700 mb-1">Nova candidatura</p>
                    <input
                      className="input-field text-sm py-2" autoFocus
                      value={form.job_title}
                      onChange={e => setForm(f => ({ ...f, job_title: e.target.value }))}
                      placeholder="Cargo *"
                      onKeyDown={e => e.key === 'Enter' && handleAdd()}
                    />
                    <input
                      className="input-field text-sm py-2"
                      value={form.company}
                      onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                      placeholder="Empresa"
                    />
                    <input
                      className="input-field text-sm py-2"
                      value={form.job_url}
                      onChange={e => setForm(f => ({ ...f, job_url: e.target.value }))}
                      placeholder="Link da vaga"
                    />
                    <input
                      type="date" className="input-field text-sm py-2"
                      value={form.applied_at}
                      onChange={e => setForm(f => ({ ...f, applied_at: e.target.value }))}
                    />
                    <textarea
                      className="input-field text-sm py-2 resize-none" rows={2}
                      value={form.notes}
                      onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                      placeholder="Notas (opcional)"
                    />
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => { setAddingTo(null); setForm(emptyForm()) }}
                        className="btn-secondary text-sm py-2 px-3 flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Cancelar
                      </button>
                      <button
                        onClick={handleAdd}
                        disabled={saving || !form.job_title.trim()}
                        className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1.5"
                      >
                        {saving
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : <Plus className="w-3.5 h-3.5" />}
                        Adicionar
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Ghost add button — só aparece se coluna vazia */
                  cards.length === 0 && addingTo !== col.id && (
                    <button
                      onClick={() => { setAddingTo(col.id); setForm(emptyForm()) }}
                      className="flex items-center justify-center gap-2 py-6 border-2 border-dashed border-gray-200
                                 rounded-2xl text-sm text-gray-400 hover:text-gray-600 hover:border-gray-300
                                 hover:bg-white/60 transition-all"
                    >
                      <Plus className="w-4 h-4" /> Adicionar candidatura
                    </button>
                  )
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Empty state */}
      {total === 0 && !loading && (
        <div className="text-center py-16 px-4">
          <p className="text-5xl mb-4">📋</p>
          <p className="text-gray-700 font-semibold text-lg">Nenhuma candidatura ainda</p>
          <p className="text-gray-400 text-sm mt-1">
            Clique no <strong>+</strong> em qualquer coluna para começar.
          </p>
        </div>
      )}

      {/* ── Edit Modal ── bottom sheet mobile / centered desktop ─────────── */}
      {editingApp && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          onPointerDown={() => setEditingApp(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl
                       shadow-2xl p-5 space-y-3 z-10 max-h-[90vh] overflow-y-auto"
            onPointerDown={e => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-1 sm:hidden" />
            <h3 className="font-bold text-gray-900">Editar candidatura</h3>

            {[
              { label: 'Cargo *',         key: 'job_title', type: 'text' },
              { label: 'Empresa',         key: 'company',   type: 'text' },
              { label: 'Link da vaga',    key: 'job_url',   type: 'text' },
              { label: 'Data de aplicação', key: 'applied_at', type: 'date' },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                <input
                  type={type}
                  className="input-field"
                  value={(editForm as any)[key]?.split?.('T')?.[0] ?? (editForm as any)[key] ?? ''}
                  onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Notas</label>
              <textarea
                className="input-field resize-none" rows={3}
                value={editForm.notes || ''}
                onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))}
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button onClick={() => setEditingApp(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={handleEditSave} disabled={editSaving}
                className="btn-primary flex-1 flex items-center justify-center gap-2">
                {editSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Move Modal ── */}
      {movingApp && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          onPointerDown={() => setMovingApp(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-white w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl shadow-2xl p-5 z-10"
            onPointerDown={e => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-3 sm:hidden" />
            <h3 className="font-bold text-gray-900 mb-0.5">Mover candidatura</h3>
            <p className="text-sm text-gray-500 mb-4 truncate">{movingApp.job_title}</p>

            <div className="space-y-2">
              {COLUMNS.map(col => {
                const isCurrent = movingApp.status === col.id
                return (
                  <button
                    key={col.id}
                    onClick={() => handleMoveTo(movingApp, col.id)}
                    disabled={isCurrent}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left
                      ${isCurrent
                        ? 'opacity-50 cursor-default bg-gray-50 border border-gray-100'
                        : 'border border-gray-100 hover:border-gray-200 hover:bg-gray-50 active:bg-gray-100'}`}
                  >
                    <span className={`w-3 h-3 rounded-full shrink-0 ${col.dot}`} />
                    <span className="text-sm font-semibold text-gray-800 flex-1">{col.label}</span>
                    {isCurrent
                      ? <span className="text-xs text-gray-400">atual</span>
                      : <ArrowRight className="w-4 h-4 text-gray-300" />
                    }
                  </button>
                )
              })}
            </div>

            <button onClick={() => setMovingApp(null)} className="mt-4 w-full btn-secondary py-3">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
