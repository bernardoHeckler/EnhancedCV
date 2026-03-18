'use client'

// ── hooks/useAuthForm.ts ──────────────────────────────────────────────────
// Hook do formulário de autenticação (login / signup / forgot).
// Gerencia: modo ativo, campos, OAuth, email/senha, tradução de erros.

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { getPasswordStrength } from '../lib/passwordStrength'
import type { Mode } from '../types'

export function useAuthForm() {
  const router = useRouter()

  const [mode,     setMode]     = useState<Mode>('login')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState<string | null>(null)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')
  const [mounted,  setMounted]  = useState(false)

  useEffect(() => { setMounted(true) }, [])

  function reset() { setError(''); setSuccess(''); setPassword('') }

  function switchMode(next: Mode) { setMode(next); reset() }

  // ── OAuth ────────────────────────────────────────────────────────────
  async function handleOAuth(provider: 'github' | 'google') {
    setLoading(provider); setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setLoading(null) }
  }

  // ── Email / Senha ─────────────────────────────────────────────────────
  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError('Informe seu e-mail.'); return }

    if (mode === 'forgot') {
      setLoading('email'); setError('')
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-callback`,
      })
      setLoading(null)
      if (error) setError(error.message)
      else setSuccess('Enviamos um link de redefinição para o seu e-mail. Verifique a caixa de entrada.')
      return
    }

    if (!password) { setError('Informe sua senha.'); return }

    if (mode === 'signup') {
      const { score } = getPasswordStrength(password)
      if (score < 3) {
        setError('Senha muito fraca. Use pelo menos 8 caracteres com letras maiúsculas, minúsculas e números.')
        return
      }
    }

    setLoading('email'); setError('')

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      setLoading(null)
      if (error) setError(translateError(error.message))
      else setSuccess('Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      setLoading(null)
      if (error) setError(translateError(error.message))
      else router.replace('/dashboard')
    }
  }

  // ── Tradução de erros do Supabase ────────────────────────────────────
  function translateError(msg: string): string {
    if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
    if (msg.includes('Email not confirmed'))        return 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
    if (msg.includes('User already registered'))    return 'Este e-mail já está cadastrado. Tente entrar.'
    if (msg.includes('Password should be at least'))return 'Senha muito curta. Mínimo 8 caracteres.'
    if (msg.includes('Unable to validate email'))   return 'E-mail inválido. Verifique o endereço informado.'
    return msg
  }

  return {
    mode, switchMode,
    email, setEmail,
    password, setPassword,
    showPass, setShowPass,
    loading, error, success,
    mounted,
    handleOAuth, handleEmailAuth,
  }
}
