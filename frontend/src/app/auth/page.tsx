'use client'

// ── page.tsx ──────────────────────────────────────────────────────────────
// Entry point da rota /auth.
// Layout dois painéis: hero (desktop) + formulário.
// Toda lógica: useAuthForm. Componentes visuais: components/*.

import { Github, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, Mail, ArrowLeft, Sparkles, Shield, Zap, FileText } from 'lucide-react'
import { useAuthForm }             from './hooks/useAuthForm'
import { GoogleIcon }              from './components/GoogleIcon'
import { PasswordStrengthBar, PasswordCriteriaList } from './components/PasswordStrengthBar'

const FEATURES = [
  { icon: Sparkles, text: 'CV gerado por IA em segundos'               },
  { icon: Shield,   text: 'Score de compatibilidade com a vaga'         },
  { icon: Zap,      text: 'Otimizado para Gupy, LinkedIn e mais'        },
]

const OAUTH_BUTTONS = [
  { id: 'google' as const, label: 'Google', icon: <GoogleIcon size={18} />,        cls: 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50' },
  { id: 'github' as const, label: 'GitHub', icon: <Github className="w-4 h-4" />,  cls: 'bg-gray-900 border-gray-900 text-white hover:bg-gray-800' },
]

export default function AuthPage() {
  const a = useAuthForm()
  if (!a.mounted) return null

  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Painel esquerdo — hero (desktop only) ── */}
      <div
        className="hidden lg:flex flex-col w-[480px] shrink-0 relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #0f172a 0%, #1e3a5f 50%, #1d4ed8 100%)' }}
      >
        {/* Decorações de fundo */}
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

          {/* Headline + features */}
          <div className="flex-1 flex flex-col justify-center gap-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                <span className="text-blue-300 text-xs font-medium">IA para sua carreira</span>
              </div>
              <h1 className="text-4xl font-bold text-white leading-tight">
                Currículo certo<br />para cada vaga
              </h1>
              <p className="text-slate-400 text-base leading-relaxed">
                A IA analisa a descrição da vaga e gera um CV personalizado, otimizado para passar pelos filtros ATS.
              </p>
            </div>
            <div className="space-y-3">
              {FEATURES.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-0.5">
            <p className="text-white text-xs">Desenvolvido por Bernardo Heckler</p>
            <p className="text-white text-xs">EnhancedCV {new Date().getFullYear()} © Todos os direitos reservados</p>
          </div>
        </div>
      </div>

      {/* ── Painel direito — formulário ── */}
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
            {a.mode === 'forgot' && (
              <button onClick={() => a.switchMode('login')}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar para login
              </button>
            )}
            <h2 className="flex text-2xl justify-center font-bold text-gray-900">
              {a.mode === 'login'  && 'Bem-vindo de volta'}
              {a.mode === 'signup' && 'Criar sua conta'}
              {a.mode === 'forgot' && 'Redefinir senha'}
            </h2>
            <p className="flex justify-center text-gray-500 text-sm mt-1">
              {a.mode === 'login'  && 'Entre para continuar sua busca de emprego'}
              {a.mode === 'signup' && 'Comece a otimizar seu currículo hoje'}
              {a.mode === 'forgot' && 'Informe seu e-mail e enviaremos um link'}
            </p>
          </div>

          {/* Feedback */}
          {a.error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /><span>{a.error}</span>
            </div>
          )}
          {a.success && (
            <div className="flex items-start gap-2.5 p-3.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-700">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /><span>{a.success}</span>
            </div>
          )}

          {/* OAuth — só login/signup e sem success */}
          {a.mode !== 'forgot' && !a.success && (
            <>
              <div className="grid grid-cols-2 gap-3">
                {OAUTH_BUTTONS.map(({ id, label, icon, cls }) => (
                  <button key={id} onClick={() => a.handleOAuth(id)} disabled={a.loading !== null}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${cls} disabled:opacity-50 disabled:cursor-not-allowed shadow-sm`}>
                    {a.loading === id ? <Loader2 className="w-4 h-4 animate-spin" /> : icon}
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

          {/* Formulário de e-mail */}
          {!a.success && (
            <form onSubmit={a.handleEmailAuth} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">E-mail</label>
                <input
                  type="email" required autoComplete="email"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                  placeholder="seu@email.com"
                  value={a.email} onChange={e => a.setEmail(e.target.value)}
                />
              </div>

              {a.mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-gray-600">Senha</label>
                    {a.mode === 'login' && (
                      <button type="button" onClick={() => a.switchMode('forgot')}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium hover:underline">
                        Esqueci minha senha
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={a.showPass ? 'text' : 'password'} required
                      autoComplete={a.mode === 'signup' ? 'new-password' : 'current-password'}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-gray-300 text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                      placeholder={a.mode === 'signup' ? 'Mínimo 8 caracteres' : '••••••••'}
                      value={a.password} onChange={e => a.setPassword(e.target.value)}
                    />
                    <button type="button" onClick={() => a.setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {a.showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {a.mode === 'signup' && <PasswordStrengthBar password={a.password} />}
                </div>
              )}

              {a.mode === 'signup' && a.password && (
                <PasswordCriteriaList password={a.password} />
              )}

              <button type="submit" disabled={a.loading !== null}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm shadow-blue-200 disabled:opacity-60 disabled:cursor-not-allowed mt-1">
                {a.loading === 'email' ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Aguarde...</>
                ) : a.mode === 'login' ? (
                  <><Mail className="w-4 h-4" /> Entrar</>
                ) : a.mode === 'signup' ? (
                  <><Mail className="w-4 h-4" /> Criar conta</>
                ) : (
                  <><Mail className="w-4 h-4" /> Enviar link</>
                )}
              </button>
            </form>
          )}

          {/* Toggle login/signup */}
          {a.mode !== 'forgot' && (
            <p className="text-center text-sm text-gray-500">
              {a.mode === 'login' ? 'Não tem conta?' : 'Já tem conta?'}{' '}
              <button onClick={() => a.switchMode(a.mode === 'login' ? 'signup' : 'login')}
                className="text-blue-600 font-semibold hover:underline">
                {a.mode === 'login' ? 'Criar conta grátis' : 'Entrar'}
              </button>
            </p>
          )}

          {/* Footer mobile */}
          <div className="md:hidden flex justify-center items-center flex-col gap-1">
            <p className="text-gray-400 text-xs">Desenvolvido por Bernardo Heckler</p>
            <p className="text-gray-400 text-xs">EnhancedCV {new Date().getFullYear()} © Todos os direitos reservados</p>
          </div>
        </div>
      </div>
    </div>
  )
}
