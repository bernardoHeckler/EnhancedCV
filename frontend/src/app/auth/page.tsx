'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import {
  FileText, Github, Eye, EyeOff, Loader2, AlertCircle,
  CheckCircle2, Mail, ArrowLeft, Sparkles, Shield, Zap
} from 'lucide-react'

// ── Ícone Google ─────────────────────────────────────────────────────────────
function GoogleIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

// ── Strength checker ──────────────────────────────────────────────────────────
function getPasswordStrength(pwd: string): { score: number; label: string; color: string } {
  if (!pwd) return { score: 0, label: '', color: '' }
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  if (score <= 1) return { score: 1, label: 'Muito fraca', color: '#ef4444' }
  if (score === 2) return { score: 2, label: 'Fraca', color: '#f97316' }
  if (score === 3) return { score: 3, label: 'Média', color: '#eab308' }
  if (score === 4) return { score: 4, label: 'Forte', color: '#22c55e' }
  return { score: 5, label: 'Muito forte', color: '#16a34a' }
}

function PasswordStrengthBar({ password }: { password: string }) {
  const { score, label, color } = getPasswordStrength(password)
  if (!password) return null
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{ backgroundColor: i <= score ? color : '#e5e7eb' }} />
        ))}
      </div>
      <p className="text-xs font-medium" style={{ color }}>{label}</p>
    </div>
  )
}

// ── Tipos ─────────────────────────────────────────────────────────────────────
type Mode = 'login' | 'signup' | 'forgot'

// ── Componente principal ──────────────────────────────────────────────────────
export default function AuthPage() {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  function reset() { setError(''); setSuccess(''); setPassword('') }

  // ── OAuth ─────────────────────────────────────────────────────────────────
  async function handleOAuth(provider: 'github' | 'google') {
    setLoading(provider); setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setLoading(null) }
  }

  // ── Email/senha ───────────────────────────────────────────────────────────
  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) { setError('Informe seu e-mail.'); return }

    if (mode === 'forgot') {
      setLoading('email'); setError('')
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?type=recovery`,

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
      if (error) { setError(translateError(error.message)) }
      else setSuccess('Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      setLoading(null)
      if (error) { setError(translateError(error.message)) }
      else router.replace('/dashboard')
    }
  }

  function translateError(msg: string): string {
    if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
    if (msg.includes('Email not confirmed')) return 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada.'
    if (msg.includes('User already registered')) return 'Este e-mail já está cadastrado. Tente entrar.'
    if (msg.includes('Password should be at least')) return 'Senha muito curta. Mínimo 8 caracteres.'
    if (msg.includes('Unable to validate email')) return 'E-mail inválido. Verifique o endereço informado.'
    return msg
  }

  const features = [
    { icon: Sparkles, text: 'CV gerado por IA em segundos' },
    { icon: Shield, text: 'Score de compatibilidade com a vaga' },
    { icon: Zap, text: 'Otimizado para Gupy, LinkedIn e mais' },
  ]

  if (!mounted) return null

  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Painel esquerdo — hero ──────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col w-[480px] shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0f172a 0%, #1e3a5f 50%, #1d4ed8 100%)' }}>

        {/* Efeito de fundo */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }} />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />

        <div className="relative z-10 flex flex-col h-full p-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-xl tracking-tight">EnhancedCV</span>
          </div>

          {/* Centro */}
          <div className="flex-1 flex flex-col justify-center gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                <span className="text-blue-300 text-xs font-medium">IA para sua carreira</span>
              </div>
              <h1 className="text-4xl font-bold text-white leading-tight">
                Currículo certo<br />
                para cada vaga
              </h1>
              <p className="text-slate-400 text-base leading-relaxed">
                A IA analisa a descrição da vaga e gera um CV personalizado, otimizado para passar pelos filtros ATS.
              </p>
            </div>

            <div className="space-y-3">
              {features.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rodapé */}
          <p className="text-slate-600 text-xs text-white">Desenvolvido por Bernardo Heckler</p>
          <p className="text-slate-600 text-xs text-white">EnhancedCV {new Date().getFullYear()} © Todos os direitos reservados</p>
        </div>
      </div>

      {/* ── Painel direito — form ────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50/50">
        <div className="w-full max-w-sm space-y-6">

          {/* Logo mobile */}
          <div className="lg:hidden flex flex-col items-center gap-2 justify-center">
            <div className="w-20 h-20 rounded-xl bg-blue-600 flex items-center justify-center">
              <FileText className="w-16 h-16 text-white" />
            </div>
            <span className="font-bold text-gray-900 text-xl">EnhancedCV</span>
          </div>

          {/* Cabeçalho */}
          <div>
            {mode === 'forgot' && (
              <button onClick={() => { setMode('login'); reset() }}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar para login
              </button>
            )}
            <h2 className="flex text-2xl justify-center font-bold text-gray-900">
              {mode === 'login' && 'Bem-vindo de volta'}
              {mode === 'signup' && 'Criar sua conta'}
              {mode === 'forgot' && 'Redefinir senha'}
            </h2>
            <p className="flex justify-center text-gray-500 text-sm mt-1">
              {mode === 'login' && 'Entre para continuar sua busca de emprego'}
              {mode === 'signup' && 'Comece a otimizar seu currículo hoje'}
              {mode === 'forgot' && 'Informe seu e-mail e enviaremos um link'}
            </p>
          </div>

          {/* Feedback */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 animate-in slide-in-from-top-1 duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 p-3.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* OAuth — apenas em login e signup */}
          {mode !== 'forgot' && !success && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'google' as const, label: 'Google', icon: <GoogleIcon size={18} />, cls: 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50' },
                  { id: 'github' as const, label: 'GitHub', icon: <Github className="w-4.5 h-4.5" />, cls: 'bg-gray-900 border-gray-900 text-white hover:bg-gray-800' },
                ].map(({ id, label, icon, cls }) => (
                  <button key={id} onClick={() => handleOAuth(id)} disabled={loading !== null}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${cls} disabled:opacity-50 disabled:cursor-not-allowed shadow-sm`}>
                    {loading === id ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400 font-medium whitespace-nowrap">ou continue com e-mail</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>
            </>
          )}

          {/* Formulário */}
          {!success && (
            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">E-mail</label>
                <input type="email" required autoComplete="email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white text-gray-900 placeholder:text-gray-400
                    focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  placeholder="seu@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-gray-600">Senha</label>
                    {mode === 'login' && (
                      <button type="button"
                        onClick={() => { setMode('forgot'); reset() }}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline">
                        Esqueci minha senha
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input type={showPass ? 'text' : 'password'} required
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm bg-white text-gray-900 placeholder:text-gray-400
                        focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                      placeholder={mode === 'signup' ? 'Mínimo 8 caracteres' : '••••••••'}
                      value={password} onChange={e => setPassword(e.target.value)} />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {mode === 'signup' && <PasswordStrengthBar password={password} />}
                </div>
              )}

              {/* Requisitos de senha no signup */}
              {mode === 'signup' && password && (
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { ok: password.length >= 8, text: '8+ caracteres' },
                    { ok: /[A-Z]/.test(password), text: 'Maiúscula' },
                    { ok: /[0-9]/.test(password), text: 'Número' },
                    { ok: /[^A-Za-z0-9]/.test(password), text: 'Símbolo (!@#...)' },
                  ].map(({ ok, text }) => (
                    <div key={text} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? 'text-green-600' : 'text-gray-400'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-green-500' : 'bg-gray-300'}`} />
                      {text}
                    </div>
                  ))}
                </div>
              )}

              <button type="submit" disabled={loading !== null}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm shadow-blue-200 disabled:opacity-60 disabled:cursor-not-allowed mt-1">
                {loading === 'email' ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Aguarde...</>
                ) : mode === 'login' ? (
                  <><Mail className="w-4 h-4" /> Entrar</>
                ) : mode === 'signup' ? (
                  <><Mail className="w-4 h-4" /> Criar conta</>
                ) : (
                  <><Mail className="w-4 h-4" /> Enviar link</>
                )}
              </button>
            </form>
          )}

          {/* Toggle login/signup */}
          {mode !== 'forgot' && (
            <p className="text-center text-sm text-gray-500">
              {mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}{' '}
              <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); reset() }}
                className="text-blue-600 font-semibold hover:underline">
                {mode === 'login' ? 'Criar conta grátis' : 'Entrar'}
              </button>
            </p>
          )}
          <div className=' md:hidden flex justify-center items-center flex-col gap-1'>
            {/* Rodapé */}
            <p className='text-gray-400 text-xs '>Desenvolvido por Bernardo Heckler</p>
            <p className='text-gray-400 text-xs '>EnhancedCV {new Date().getFullYear()} © Todos os direitos reservados</p>
          </div>
        </div>
      </div>
    </div>
  )
}
