'use client'

// ── hooks/useDashboardData.ts ─────────────────────────────────────────────
// Hook responsável por TODA a busca de dados do dashboard.
//
// Fontes de dados:
//   1. Supabase (auth + perfil do usuário)
//   2. API /analysis/dashboard-stats (stats de CVs)
//   3. API /analysis/profile-missing-sections (seções incompletas)
//
// Usa fetchWithCache para evitar re-fetches desnecessários (TTL configurado).

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { fetchWithCache } from '@/lib/useCache'
import type { DashboardStats, MissingSection } from '../types'

type DashboardData = {
  userName: string
  avatarUrl: string
  stats: DashboardStats | null
  missingSections: MissingSection[]
  loading: boolean
  handleLogout: () => Promise<void>
}

export function useDashboardData(): DashboardData {
  const router = useRouter()
  const [userName,        setUserName]        = useState('')
  const [avatarUrl,       setAvatarUrl]       = useState('')
  const [stats,           setStats]           = useState<DashboardStats | null>(null)
  const [missingSections, setMissingSections] = useState<MissingSection[]>([])
  const [loading,         setLoading]         = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.push('/'); return }

      // ── 1. Perfil do usuário (cache 5 min) ───────────────────────────
      const { data: profileData } = await fetchWithCache(
        `profile:${session.user.id}`,
        async () => {
          const { data } = await supabase
            .from('profiles')
            .select('full_name, avatar_url')
            .eq('id', session.user.id)
            .single()
          return data
        },
        300_000
      )
      if (profileData?.full_name) setUserName(profileData.full_name.split(' ')[0])
      if (profileData?.avatar_url) setAvatarUrl(profileData.avatar_url)

      // ── 2. Stats do dashboard (cache 60s) ────────────────────────────
      try {
        const { data: statsData, fromCache } = await fetchWithCache(
          `dashboard-stats:${session.user.id}`,
          async () => {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/analysis/dashboard-stats`,
              { headers: { Authorization: `Bearer ${session.access_token}` } }
            )
            if (!res.ok) throw new Error('Erro ao buscar stats')
            return res.json()
          },
          60_000
        )
        setStats(statsData)
        // Se veio do cache, já pode liberar o loading antes das outras requests
        if (fromCache) setLoading(false)
      } catch {}

      // ── 3. Seções faltantes do perfil (cache 5 min) ──────────────────
      try {
        const { data: missingSectionsData } = await fetchWithCache(
          `missing-sections:${session.user.id}`,
          async () => {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/analysis/profile-missing-sections`,
              { headers: { Authorization: `Bearer ${session.access_token}` } }
            )
            if (!res.ok) throw new Error()
            return res.json()
          },
          300_000
        )
        if (missingSectionsData?.data?.missing_sections) {
          setMissingSections(missingSectionsData.data.missing_sections)
        }
      } catch {}

      finally { setLoading(false) }
    }

    load()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  return { userName, avatarUrl, stats, missingSections, loading, handleLogout }
}
