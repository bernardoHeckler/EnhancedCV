'use client'

// ── hooks/useKanban.ts ────────────────────────────────────────────────────
// Hook central do Kanban.
// Gerencia:
//   - Lista de candidaturas (fetch inicial)
//   - CRUD: adicionar, editar, deletar
//   - Mover candidatura entre colunas (com optimistic update)
//   - Estado dos modais (addingTo, editingApp, movingApp)
//
// ⚙️  Optimistic Update (padrão usado em move e delete):
// A UI é atualizada imediatamente, sem esperar a API.
// Se a API falhar, o estado é revertido para o valor anterior.
// Isso torna a interação instantânea para o usuário.

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { COLUMNS } from '../constants'
import { emptyForm, type Application, type AppStatus, type NewCardForm } from '../types'

export function useKanban() {
  const router = useRouter()

  const [apps,        setApps]        = useState<Application[]>([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState('')

  // Modal: adicionar card inline numa coluna
  const [addingTo,    setAddingTo]    = useState<AppStatus | null>(null)
  const [form,        setForm]        = useState<NewCardForm>(emptyForm())
  const [saving,      setSaving]      = useState(false)

  // Modal: editar candidatura existente
  const [editingApp,  setEditingApp]  = useState<Application | null>(null)
  const [editForm,    setEditForm]    = useState<Partial<Application>>({})
  const [editSaving,  setEditSaving]  = useState(false)

  // Modal: mover candidatura
  const [movingApp,   setMovingApp]   = useState<Application | null>(null)

  // ── Auth helper ───────────────────────────────────────────────────────
  async function getToken(): Promise<string> {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    return session.access_token
  }

  // ── Carregamento inicial ──────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) setApps(await res.json())
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // ── Utilitário: cards de uma coluna ordenados por position ────────────
  function colApps(status: AppStatus): Application[] {
    return apps
      .filter(a => a.status === status)
      .sort((a, b) => a.position - b.position)
  }

  // ── Adicionar candidatura ─────────────────────────────────────────────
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
      setAddingTo(null)
      setForm(emptyForm())
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  // ── Deletar candidatura (optimistic) ─────────────────────────────────
  async function handleDelete(id: string) {
    const prev = apps
    setApps(p => p.filter(a => a.id !== id))  // remove imediatamente da UI
    try {
      const token = await getToken()
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/applications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch (e: any) {
      setError(e.message)
      setApps(prev)  // reverte se falhar
    }
  }

  // ── Editar candidatura ────────────────────────────────────────────────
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
    } catch (e: any) {
      setError(e.message)
    } finally {
      setEditSaving(false)
    }
  }

  // ── Mover candidatura (optimistic) — usado pelo drag E pelo modal ─────
  const handleMoveTo = useCallback(async (app: Application, targetStatus: AppStatus) => {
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
  }, [apps])

  // ── Handler de drop do drag (adaptador para handleMoveTo) ─────────────
  const handleDrop = useCallback((cardId: string, targetStatus: AppStatus) => {
    const app = apps.find(a => a.id === cardId)
    if (app) handleMoveTo(app, targetStatus)
  }, [apps, handleMoveTo])

  return {
    // Data
    apps, loading, error, setError,
    colApps,
    // Add modal
    addingTo, setAddingTo,
    form, setForm,
    saving, handleAdd,
    // Edit modal
    editingApp, setEditingApp,
    editForm, setEditForm,
    editSaving, handleEditSave,
    // Move modal
    movingApp, setMovingApp,
    handleDelete,
    handleMoveTo,
    // Drag drop
    handleDrop,
  }
}