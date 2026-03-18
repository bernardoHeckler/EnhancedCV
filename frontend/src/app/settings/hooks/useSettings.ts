'use client'

// ── hooks/useSettings.ts ──────────────────────────────────────────────────
// Hook da rota /settings.
// Responsabilidade única: buscar a configuração de modelos da API.
// Esta rota é read-only — não há mutations.

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { Config } from '../types'

export function useSettings() {
  const router = useRouter()
  const [config,  setConfig]  = useState<Config | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { router.replace('/auth'); return }
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/models/config`,
          { headers: { Authorization: `Bearer ${session.access_token}` } }
        )
        if (res.ok) setConfig(await res.json())
      } catch {}
      finally { setLoading(false) }
    }
    load()
  }, [router])

  return { config, loading }
}
