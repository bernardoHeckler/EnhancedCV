'use client'

// ── useAnalysisApi ────────────────────────────────────────────────────────
// Hook responsável por TODAS as chamadas de API da rota /analysis.
// Separa lógica de rede do componente de UI — facilita mocks em testes.

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { AnalysisResult, SavedAnalysis, SuggestionsResult } from '../types'

export function useAnalysisApi() {
  const router = useRouter()

  // Obtém o token JWT da sessão Supabase.
  // Redireciona para / se sessão expirou — padrão "guard" de autenticação.
  async function getToken(): Promise<string> {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      router.push('/')
      throw new Error('Sessão expirada')
    }
    return session.access_token
  }

  async function fetchHistory(): Promise<SavedAnalysis[]> {
    const token = await getToken()
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility/history`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    if (!res.ok) throw new Error('Erro ao carregar histórico')
    return res.json()
  }

  async function fetchSuggestions(): Promise<SuggestionsResult | null> {
    const token = await getToken()
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/analysis/suggestions`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
    if (!res.ok) return null
    const data = await res.json()
    return data.empty ? null : data
  }

  async function runCompatibility(params: {
    job_description: string
    job_title?: string
    company?: string
    force_new?: boolean
  }): Promise<AnalysisResult> {
    const token = await getToken()
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...params, use_profile: true }),
      }
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.detail || 'Erro na análise.')
    return data
  }

  async function deleteAnalysis(id: string): Promise<void> {
    const token = await getToken()
    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/analysis/compatibility/${id}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
    )
  }

  async function refreshSuggestions(): Promise<SuggestionsResult> {
    const token = await getToken()
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/analysis/suggestions/refresh`,
      { method: 'POST', headers: { Authorization: `Bearer ${token}` } }
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.detail || 'Erro ao gerar sugestões.')
    return data
  }

  return {
    fetchHistory,
    fetchSuggestions,
    runCompatibility,
    deleteAnalysis,
    refreshSuggestions,
  }
}
