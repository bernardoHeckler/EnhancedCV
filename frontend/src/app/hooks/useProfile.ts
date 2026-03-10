'use client'
/**
 * frontend/src/hooks/useProfile.ts
 *
 * Hook centralizado para buscar o perfil do usuário.
 * Escuta o evento global 'enhancedcv:profile-updated' e re-busca
 * automaticamente quando qualquer componente salvar dados.
 */

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { PROFILE_UPDATED_EVENT } from '@/lib/profileEvents'

export type Profile = {
  id:               string
  full_name:        string
  email:            string
  avatar_url:       string
  city:             string
  state:            string
  country:          string
  phone:            string
  job_type:         string[]
  linkedin_url:     string
  github_url:       string
  portfolio_url:    string
  blog_url:         string
  instagram_url:    string
  other_links:      { label: string; url: string }[]
  onboarding_done:  boolean
  profile_complete: boolean
}

export function useProfile() {
  const [profile,  setProfile]  = useState<Profile | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { setLoading(false); return }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/profile/me`,
        {
          headers:  { Authorization: `Bearer ${session.access_token}` },
          cache:    'no-store',  // sempre dado fresco
        }
      )
      if (res.ok)              setProfile(await res.json())
      else if (res.status !== 404) setError('Erro ao carregar perfil')
    } catch {
      setError('Erro de conexão')
    } finally {
      setLoading(false)
    }
  }, [])

  // Carrega na montagem
  useEffect(() => { fetchProfile() }, [fetchProfile])

  // Escuta evento global → re-busca quando qualquer tela salvar dados
  useEffect(() => {
    window.addEventListener(PROFILE_UPDATED_EVENT, fetchProfile)
    return () => window.removeEventListener(PROFILE_UPDATED_EVENT, fetchProfile)
  }, [fetchProfile])

  return { profile, loading, error, refreshProfile: fetchProfile }
}
