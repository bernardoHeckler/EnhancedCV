'use client'

/**
 * frontend/src/app/auth/reset-password/page.tsx
 *
 * Com PKCE flow:
 * - Sessão já foi estabelecida pelo /auth/callback antes de chegar aqui
 * - Verifica se há sessão ativa via getSession()
 * - Se ?expired=true na URL → mostra tela de link expirado
 */

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { Session } from '@supabase/supabase-js'
import {
  FileText, Eye, EyeOff, Loader2,
  CheckCircle2, AlertCircle, ArrowLeft,
} from 'lucide-react'

function getStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: '', color: '' }
  let s = 0
  if (pwd.length >= 8)           s++
  if (pwd.length >= 12)          s++
  if (/[A-Z]/.test(pwd))         s++
  if (/[0-9]/.test(pwd))         s++
  if (/[^A-Za-z0-9]/.test(pwd))  s++
  if (s <= 1) return { score: 1, label: 'Muito fraca',  color: '#ef4444' }
  if (s === 2) return { score: 2, label: 'Fraca',        color: '#f97316' }
  if (s === 3) return { score: 3, label: 'Média',        color: '#eab308' }
  if (s === 4) return { score: 4, label: 'Forte',        color: '#22c55e' }
  return             { score: 5, label: 'Muito forte',  color: '#16a34a' }
}

type PageState = 'loading' | 'ready' | 'expired' | 'success'

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    }>
      <ResetContent />
    </Suspense>
  )
}

function ResetContent() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const isExpired    = searchParams.get('expired') === 'true'

  const [pageState, setPageState] = useState<PageState>(isExpired ? 'expired' : 'loading')
  const [password,  setPassword]  = useState('')
  const [confirm,   setConfirm]   = useState('')
  const [showPass,  setShowPass]  = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [error,     setError]     = useState('')

  useEffect(() => {
    if (isExpired) return

    // Com PKCE, a sessão já foi estabelecida pelo route.ts antes de chegar aqui
    supabase.auth.getSession().then(({ data }: { data: { session: Session | null } }) => {
      setPageState(data.session ? 'ready' : 'expired')
    })
  }, [isExpired])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password)             { setError('Informe a nova senha.'); return }
    if (password !== confirm)  { setError('As senhas não coincidem.'); return }
    const { score } = getStrength(password)
    if (score < 3) {
      setError('Senha fraca. Use 8+ caracteres, uma maiúscula e um número.')
      return
    }

    setSaving(true); setError('')

    const { error } = await supabase.auth.updateUser({ password })
    setSaving(false)

    if (error) {
      if (error.message.includes('same password')) {
        setError('A nova senha não pode ser igual à anterior.')
      } else if (error.message.includes('Auth session missing')) {
        setError('Sessão expirada. Solicite um novo link.')
        setPageState('expired')
      } else {
        setError(error.message)
      }
      return
    }

    setPageState('success')
    await supabase.auth.signOut()
    setTimeout(() => router.replace('/auth'), 2500)
  }

  const strength = getStrength(password)

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-6">

        <div className="flex items-center gap-2 justify-center">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 text-xl">EnhancedCV</span>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 space-y-5">

          {pageState === 'loading' && (
            <div className="text-center py-6 space-y-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
              <p className="text-sm text-gray-500">Verificando link...</p>
            </div>
          )}

          {pageState === 'expired' && (
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">Link expirado</h2>
                <p className="text-gray-500 text-sm">
                  O link expirou ou já foi usado. Solicite um novo — é imediato.
                </p>
              </div>
              <button onClick={() => router.replace('/auth')}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                  border border-gray-300 text-sm font-medium text-gray-700
                  hover:bg-gray-50 transition-all">
                <ArrowLeft className="w-4 h-4" /> Solicitar novo link
              </button>
            </div>
          )}

          {pageState === 'success' && (
            <div className="text-center space-y-3 py-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-green-600" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Senha redefinida!</h2>
              <p className="text-gray-500 text-sm">Redirecionando para o login...</p>
            </div>
          )}

          {pageState === 'ready' && (
            <>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Nova senha</h2>
                <p className="text-gray-500 text-sm mt-1">Escolha uma senha forte.</p>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200
                  rounded-xl text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Nova senha
                  </label>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} required autoFocus
                      placeholder="Mínimo 8 caracteres"
                      value={password} onChange={e => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300
                        text-sm bg-white text-gray-900 placeholder:text-gray-400
                        focus:outline-none focus:ring-2 focus:ring-blue-500/30
                        focus:border-blue-500 transition-all" />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex gap-1">
                        {[1,2,3,4,5].map(i => (
                          <div key={i} className="h-1 flex-1 rounded-full transition-all"
                            style={{ backgroundColor: i <= strength.score ? strength.color : '#e5e7eb' }} />
                        ))}
                      </div>
                      <p className="text-xs font-medium" style={{ color: strength.color }}>
                        {strength.label}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                    Confirmar senha
                  </label>
                  <input type="password" required placeholder="Repita a senha"
                    value={confirm} onChange={e => setConfirm(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white
                      text-gray-900 placeholder:text-gray-400 focus:outline-none
                      focus:ring-2 transition-all
                      ${confirm && password !== confirm
                        ? 'border-red-400 focus:ring-red-300/30'
                        : 'border-gray-300 focus:ring-blue-500/30 focus:border-blue-500'}`} />
                  {confirm && password !== confirm && (
                    <p className="text-xs text-red-500 mt-1">As senhas não coincidem.</p>
                  )}
                </div>

                <button type="submit" disabled={saving || !password || !confirm}
                  className="w-full flex items-center justify-center gap-2 py-2.5
                    rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm
                    font-semibold transition-all shadow-sm shadow-blue-200
                    disabled:opacity-60 disabled:cursor-not-allowed">
                  {saving
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Salvando...</>
                    : 'Redefinir senha'}
                </button>
              </form>
            </>
          )}
        </div>

        {pageState !== 'success' && (
          <p className="text-center text-xs text-gray-400">
            Lembrou a senha?{' '}
            <button onClick={() => router.push('/auth')}
              className="text-blue-600 font-medium hover:underline">
              Voltar ao login
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
