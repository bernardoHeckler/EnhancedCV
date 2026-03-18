// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados + funções utilitárias puras da rota /dashboard.

// Shape retornado por GET /analysis/dashboard-stats
export type DashboardStats = {
  total_cvs_generated: number
  platform_breakdown: Record<string, number>
  profile_complete: boolean
  profile_sections_filled: number
  profile_sections_total: number
  recent_cvs: RecentCV[]
  last_compatibility: LastCompatibility | null
}

export type RecentCV = {
  id: string
  created_at: string
  job_postings?: {
    title?: string
    company?: string
  }
}

export type LastCompatibility = {
  score: number
  nivel: string
  job_title: string
  created_at: string
}

export type MissingSection = {
  section: string
  label: string
}

// Retorna classe Tailwind de cor conforme faixa de score
export function scoreColorClass(s: number): string {
  return s >= 66 ? 'text-green-600' : s >= 41 ? 'text-yellow-600' : 'text-red-500'
}

// Calcula % de completude do perfil (0-100)
export function profilePercent(filled: number, total: number): number {
  return total > 0 ? Math.round((filled / total) * 100) : 0
}
