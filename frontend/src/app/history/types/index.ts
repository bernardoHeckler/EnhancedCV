// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados + constantes de UI da rota /history.

export type GeneratedCV = {
  id: string
  content_md: string
  ai_model: string
  version: number
  created_at: string
  job_postings: {
    title:    string | null
    company:  string | null
    platform: string | null
  } | null
}

// ── Constantes de UI ──────────────────────────────────────────────────────
// ⚠️  PLATFORM_COLORS também existe em app/dashboard/constants/index.ts.
// Se uma terceira rota precisar, mova para src/constants/platformColors.ts
// (constante global do projeto).

export const PLATFORM_COLORS: Record<string, string> = {
  Gupy:     'bg-orange-50 text-orange-700 border-orange-200',
  LinkedIn: 'bg-blue-50 text-blue-700 border-blue-200',
  Indeed:   'bg-purple-50 text-purple-700 border-purple-200',
  Catho:    'bg-green-50 text-green-700 border-green-200',
  Infojobs: 'bg-yellow-50 text-yellow-700 border-yellow-200',
}

// Gera o nome do arquivo PDF a partir dos dados do CV
export function buildPdfFileName(cv: GeneratedCV): string {
  return `CV_${cv.job_postings?.title || 'CV'}${cv.job_postings?.company ? `_${cv.job_postings.company}` : ''}_EnhancedCV.pdf`
    .replace(/\s+/g, '_')
}

// Gera o nome do arquivo Markdown
export function buildMdFileName(cv: GeneratedCV): string {
  return `CV_${cv.job_postings?.title || 'gerado'}_EnhancedCV.md`.replace(/\s+/g, '_')
}
