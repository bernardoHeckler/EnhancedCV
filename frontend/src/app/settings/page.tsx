'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import {
  Cpu, ChevronLeft, Loader2, ArrowRight,
  CheckCircle2, AlertTriangle, Info, Zap, FileText, History
} from 'lucide-react'

type RouteItem = {
  task:        string
  task_label:  string
  primary:     string
  primary_id:  string
  fallback:    string
  fallback_id: string
  max_tokens:  number
  temperature: number
}

type Config = {
  routing:     RouteItem[]
  strategy:    string
  description: string
}

function modelColor(name: string) {
  if (name.includes('2.5')) return { dot: 'bg-violet-500', text: 'text-violet-700', bg: 'bg-violet-50 border-violet-200' }
  if (name.includes('2.0')) return { dot: 'bg-blue-500',   text: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200'     }
  if (name.includes('1.5')) return { dot: 'bg-slate-400',  text: 'text-slate-600',  bg: 'bg-slate-50 border-slate-200'   }
  return                           { dot: 'bg-gray-400',   text: 'text-gray-600',   bg: 'bg-gray-50 border-gray-200'     }
}

const RPD_INFO: Record<string, string> = {
  'Gemini 2.5 Flash':      '20/dia',
  'Gemini 2.5 Flash Lite': '20/dia',
  'Gemini 2.0 Flash':      '1.500/dia',
  'Gemini 2.0 Flash Lite': '1.500/dia',
  'Gemini 1.5 Flash':      '1.500/dia',
  'Gemini 1.5 Flash 8B':   '1.500/dia',
  'Gemini 1.5 Pro':        '50/dia',
  'Gemini 3 Flash':        '20/dia',
}

export default function SettingsPage() {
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

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between">

          {/* Logo */}
          <div  className="flex items-center gap-2 group">
            <Link href="/dashboard" className="flex items-center gap-2 group shrink-0">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center group-hover:shadow-lg transition-shadow">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <span className="font-bold text-white text-lg">EnhancedCV</span>
            </Link>
            <span className="text-white mx-1">·</span>
            <span className="text-sm text-white">Modelos de IA</span>
            <Cpu className='text-blue-100' />
          </div>
          {/* Nav — ícone + label no desktop, só ícone no mobile */}
          <nav className="flex items-center gap-3">
            {[
              { href: '/dashboard',  Icon: History,    label: 'Voltar',     color: 'text-blue-100 hover:text-white hover:bg-blue-500' },
            ].map(({ href, Icon, label, color }) => (
              <Link key={href} href={href}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg transition-all ${color}`}>
                <ChevronLeft className="w-5 h-5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>


      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-fade-in">

        {/* Info card */}
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-50/50 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 shrink-0">
              <Info className="w-4 h-4 text-blue-600" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">Roteamento inteligente</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                O sistema escolhe automaticamente o modelo ideal para cada tarefa. 
                Se o principal atingir o limite, o fallback ativa sem interrupções.
              </p>
            </div>
          </div>
        </div>

        {/* Routing config */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : config ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-semibold text-gray-900">Configuração por tarefa</h2>
              <span className="text-xs text-gray-400">{config.routing.length} tarefas</span>
            </div>

            {config.routing.map((item) => {
              const primary  = modelColor(item.primary)
              const fallback = modelColor(item.fallback)
              return (
                <div key={item.task} className="group rounded-2xl border border-gray-200 bg-white p-5 hover:border-gray-300 hover:shadow-md transition-all duration-200">
                  
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.task_label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Task ID: {item.task}</p>
                    </div>
                    <Zap className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Routing flow */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      {/* Primary model */}
                      <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border-2 text-xs font-medium transition-all ${primary.bg}`}>
                        <CheckCircle2 className={`w-4 h-4 shrink-0 ${primary.text}`} />
                        <span className={primary.text}>{item.primary}</span>
                        <span className="text-gray-400 font-normal ml-1">
                          {RPD_INFO[item.primary] || ''}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-gray-300">
                        <ArrowRight className="w-4 h-4" />
                        <span className="text-xs text-gray-400 font-medium">fallback</span>
                      </div>

                      {/* Fallback model */}
                      <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border-2 text-xs font-medium transition-all ${fallback.bg}`}>
                        <AlertTriangle className={`w-4 h-4 shrink-0 ${fallback.text}`} />
                        <span className={fallback.text}>{item.fallback}</span>
                        <span className="text-gray-400 ml-1">
                          {RPD_INFO[item.fallback] || ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Parameters */}
                  <div className="flex gap-6 text-xs mt-4 pt-4 border-t border-gray-100">
                    <div>
                      <span className="text-gray-500">Max tokens</span>
                      <p className="font-semibold text-gray-900 mt-1">
                        {item.max_tokens.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Temperatura</span>
                      <p className="font-semibold text-gray-900 mt-1">
                        {item.temperature}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        {/* Limits legend */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-gray-900">Limites diários (RPD)</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { name: 'Gemini 2.5 Flash',      rpd: 20,   color: 'bg-violet-500' },
              { name: 'Gemini 2.5 Flash Lite',  rpd: 20,   color: 'bg-violet-400' },
              { name: 'Gemini 2.0 Flash',       rpd: 1500, color: 'bg-blue-500'   },
              { name: 'Gemini 2.0 Flash Lite',  rpd: 1500, color: 'bg-blue-400'   },
              { name: 'Gemini 1.5 Flash',       rpd: 1500, color: 'bg-slate-400'  },
              { name: 'Gemini 1.5 Flash 8B',    rpd: 1500, color: 'bg-slate-300'  },
              { name: 'Gemini 1.5 Pro',         rpd: 50,   color: 'bg-amber-500'  },
              { name: 'Gemini 3 Flash',         rpd: 20,   color: 'bg-violet-600' },
            ].map(({ name, rpd, color }) => (
              <div key={name} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-2.5 h-2.5 rounded-full ${color} shrink-0`} />
                <span className="text-sm text-gray-700 truncate flex-1">{name}</span>
                <span className="text-sm font-semibold text-gray-900 shrink-0">
                  {rpd.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  )
}
