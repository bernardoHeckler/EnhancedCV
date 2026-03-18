// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados da rota /settings.

export type RouteItem = {
  task:        string
  task_label:  string
  primary:     string
  primary_id:  string
  fallback:    string
  fallback_id: string
  max_tokens:  number
  temperature: number
}

export type Config = {
  routing:     RouteItem[]
  strategy:    string
  description: string
}

// ── Utilitário puro ───────────────────────────────────────────────────────
// Retorna as classes Tailwind de cor baseadas na versão do modelo Gemini.
// Isolado aqui para ser testável e reutilizável sem depender de componentes.

export type ModelColors = {
  dot:  string
  text: string
  bg:   string
}

export function modelColor(name: string): ModelColors {
  if (name.includes('2.5')) return { dot: 'bg-violet-500', text: 'text-violet-700', bg: 'bg-violet-50 border-violet-200' }
  if (name.includes('2.0')) return { dot: 'bg-blue-500',   text: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200'     }
  if (name.includes('1.5')) return { dot: 'bg-slate-400',  text: 'text-slate-600',  bg: 'bg-slate-50 border-slate-200'   }
  return                           { dot: 'bg-gray-400',   text: 'text-gray-600',   bg: 'bg-gray-50 border-gray-200'     }
}
