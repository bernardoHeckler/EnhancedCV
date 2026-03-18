// ── Types ─────────────────────────────────────────────────────────────────
// Contratos de dados da rota /analysis
// Espelham o shape que vem da API (backend FastAPI)

export type BreakdownItem = {
  score: number
  label: string
  descricao?: string
  peso?: number
}

export type AnalysisResult = {
  score: number
  nivel: string
  resumo: string
  breakdown?: Record<string, BreakdownItem>
  pontos_fortes?: string[]
  lacunas?: string[]
  recomendacoes?: string[]
  palavras_chave_presentes?: string[]
  palavras_chave_ausentes?: string[]
  cached?: boolean
  cached_at?: string
  analysis_id?: string
}

export type SavedAnalysis = {
  id: string
  job_title: string
  company: string
  score: number
  nivel: string
  created_at: string
  result_json: AnalysisResult
}

export type SuggestionsResult = {
  resumo_geral: string
  score_completude: number
  urgente?: string[]
  por_secao?: Record<string, { status: string; sugestoes: string[] }>
  tecnologias_para_adicionar?: string[]
  proximos_passos?: string[]
  cached?: boolean
  generated_at?: string
}

// ── Constantes de UI ──────────────────────────────────────────────────────

export const STATUS_COLORS: Record<string, string> = {
  ok: 'text-green-700 bg-green-50 border-green-200',
  'atenção': 'text-yellow-700 bg-yellow-50 border-yellow-200',
  crítico: 'text-red-700 bg-red-50 border-red-200',
}

export const SECTION_LABELS: Record<string, string> = {
  skills: 'Competências',
  experiencias: 'Experiências',
  projetos: 'Projetos',
  educacao: 'Educação',
  certificacoes: 'Certificações',
}

// Ordem canônica das dimensões do breakdown
export const BREAKDOWN_ORDER = ['skills_tecnicas', 'experiencia', 'senioridade', 'keywords_ats']

// Retorna cor hex conforme faixa de score
export function scoreColor(s: number): string {
  return s >= 86 ? '#16a34a' : s >= 66 ? '#2563eb' : s >= 41 ? '#d97706' : '#dc2626'
}
