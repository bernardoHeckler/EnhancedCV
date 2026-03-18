'use client'

// ── hooks/useProProfile.ts ────────────────────────────────────────────────
// Hook central da rota /pro-profile.
// Gerencia:
//   - Carregamento do snapshot do perfil
//   - Estado de dados de todas as seções
//   - Helpers de update/add/remove de listas
//   - Save por seção (com feedback de saved/error)
//   - Aplicação do merge de importação

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { SECTIONS, INITIAL_DATA } from '../constants'
import { mergeImportedData } from '../lib/mergeImport'
import { toMonthInput, type ProfileData, type SectionId, type AllSectionStates } from '../types'

const EMPTY_SECTION_STATE = { saving: false, saved: false, error: '' }

export function useProProfile() {
  const router       = useRouter()
  const searchParams = useSearchParams()

  const initSection  = (searchParams.get('section') as SectionId) || 'target_jobs'
  const [activeSection, setActiveSection] = useState<SectionId>(
    SECTIONS.find(s => s.id === initSection) ? initSection : 'target_jobs'
  )

  const [data,        setData]        = useState<ProfileData>(INITIAL_DATA)
  const [loading,     setLoading]     = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showImport,  setShowImport]  = useState(false)

  const [sectionState, setSectionState] = useState<AllSectionStates>(
    Object.fromEntries(SECTIONS.map(s => [s.id, EMPTY_SECTION_STATE])) as AllSectionStates
  )

  // Cache do token para evitar múltiplos getSession() durante saves
  const tokenRef = useRef<string>('')
  async function getToken(): Promise<string> {
    if (tokenRef.current) return tokenRef.current
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/'); throw new Error('Sessão expirada') }
    tokenRef.current = session.access_token
    return tokenRef.current
  }

  // ── Carrega snapshot ──────────────────────────────────────────────────
  useEffect(() => {
    async function load() {
      try {
        const token = await getToken()
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/pro-profile/snapshot`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        if (!res.ok) return
        const snap = await res.json()
        if (!Object.values(snap).some((arr: any) => arr.length > 0)) return

        setData({
          target_jobs: snap.target_jobs.length > 0
            ? snap.target_jobs.map((t: any) => ({ title: t.title || '', seniority: t.seniority || 'Pleno' }))
            : INITIAL_DATA.target_jobs,
          skills: snap.skills.map((s: any) => ({
            category: s.category || '', name: s.name || '', level: s.level || '',
          })),
          experiences: snap.experiences.map((e: any) => ({
            job_title: e.job_title || '', company: e.company || '', location: e.location || '',
            start_date: toMonthInput(e.start_date), end_date: toMonthInput(e.end_date),
            is_current: e.is_current || false, description: e.description || '',
            achievements: e.achievements || [], technologies: e.technologies || [],
          })),
          projects: snap.projects.map((p: any) => ({
            name: p.name || '', description: p.description || '', url: p.url || '', repo_url: p.repo_url || '',
            technologies: p.technologies || [],
            start_date: toMonthInput(p.start_date), end_date: toMonthInput(p.end_date),
            is_ongoing: p.is_ongoing || false,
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
      } catch { }
      finally { setLoading(false) }
    }
    load()
  }, [])

  // ── Helpers de manipulação de listas ─────────────────────────────────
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

  // ── Save de seção ─────────────────────────────────────────────────────
  async function saveSection(sectionId: SectionId) {
    setSectionState(prev => ({ ...prev, [sectionId]: { saving: true, saved: false, error: '' } }))
    try {
      const token = await getToken()
      const payload = {
        target_jobs:    data.target_jobs.filter(t => t.title?.trim()),
        skills:         data.skills.filter(s => s.name?.trim()),
        experiences:    data.experiences.filter(e => e.job_title?.trim() || e.company?.trim()),
        projects:       data.projects.filter(p => p.name?.trim()),
        education:      data.education.filter(e => e.institution?.trim() || e.field?.trim()),
        certifications: data.certifications.filter(c => c.name?.trim()),
        languages:      data.languages.filter(l => l.name?.trim()),
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/pro-profile/wizard/save`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        }
      )
      const json = await res.json()
      if (!res.ok) throw new Error(json.detail || 'Erro ao salvar.')

      setSectionState(prev => ({ ...prev, [sectionId]: { saving: false, saved: true, error: '' } }))
      setTimeout(() => {
        setSectionState(prev => ({ ...prev, [sectionId]: { ...prev[sectionId], saved: false } }))
      }, 3000)
    } catch (e: any) {
      setSectionState(prev => ({
        ...prev, [sectionId]: { saving: false, saved: false, error: e.message }
      }))
    }
  }

  // ── Importação de CV ──────────────────────────────────────────────────
  function handleImport(imported: Partial<ProfileData>) {
    setData(prev => mergeImportedData(prev, imported))
    // Navega para a primeira seção que teve dados importados
    const firstPopulated = SECTIONS.find(s => (imported[s.id] as any[])?.length > 0)
    if (firstPopulated) setActiveSection(firstPopulated.id)
  }

  // ── Navegação entre seções ────────────────────────────────────────────
  function switchSection(id: SectionId) {
    setActiveSection(id)
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return {
    // State
    data, loading, activeSection, sidebarOpen, showImport, sectionState,
    // Actions
    setData, setSidebarOpen, setShowImport,
    updateList, addItem, removeItem,
    saveSection, handleImport, switchSection,
    // Auth
    getToken,
  }
}
