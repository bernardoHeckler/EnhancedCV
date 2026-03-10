'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import LoginPage from './auth/page'
import { Loader2, FileText } from 'lucide-react'
import { useState } from 'react'

export default function Home() {
  const router   = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    async function check() {
      const { data: { session } } = await supabase.auth.getSession()

      if (!session) {
        setChecking(false)
        return
      }

      // Sessão existe — verifica onboarding sem bloquear o servidor
      const { data: profile } = await supabase
        .from('profiles')
        .select('onboarding_done')
        .eq('id', session.user.id)
        .single()

      router.replace(profile?.onboarding_done ? '/dashboard' : '/onboarding')
    }
    check()
  }, [])

  // Enquanto verifica sessão mostra splash minimalista
  if (checking) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
          <FileText className="w-6 h-6 text-white" />
        </div>
        <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
      </div>
    )
  }

  return <LoginPage />
}
