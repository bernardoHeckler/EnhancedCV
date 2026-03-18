// ── constants/index.ts ────────────────────────────────────────────────────
// Dados estáticos da rota /settings.

// Requests Per Day por modelo — exibido inline nos cards de roteamento
export const RPD_INFO: Record<string, string> = {
  'Gemini 2.5 Flash':      '20/dia',
  'Gemini 2.5 Flash Lite': '20/dia',
  'Gemini 2.0 Flash':      '1.500/dia',
  'Gemini 2.0 Flash Lite': '1.500/dia',
  'Gemini 1.5 Flash':      '1.500/dia',
  'Gemini 1.5 Flash 8B':   '1.500/dia',
  'Gemini 1.5 Pro':        '50/dia',
  'Gemini 3 Flash':        '20/dia',
}

// Dados da legenda de limites diários (card de rodapé)
export type LimitEntry = {
  name:  string
  rpd:   number
  color: string  // classe Tailwind para o dot colorido
}

export const LIMITS_LEGEND: LimitEntry[] = [
  { name: 'Gemini 2.5 Flash',      rpd: 20,   color: 'bg-violet-500' },
  { name: 'Gemini 2.5 Flash Lite', rpd: 20,   color: 'bg-violet-400' },
  { name: 'Gemini 2.0 Flash',      rpd: 1500, color: 'bg-blue-500'   },
  { name: 'Gemini 2.0 Flash Lite', rpd: 1500, color: 'bg-blue-400'   },
  { name: 'Gemini 1.5 Flash',      rpd: 1500, color: 'bg-slate-400'  },
  { name: 'Gemini 1.5 Flash 8B',   rpd: 1500, color: 'bg-slate-300'  },
  { name: 'Gemini 1.5 Pro',        rpd: 50,   color: 'bg-amber-500'  },
  { name: 'Gemini 3 Flash',        rpd: 20,   color: 'bg-violet-600' },
]
