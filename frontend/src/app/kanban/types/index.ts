// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados da rota /kanban.

export type AppStatus = 'applied' | 'interview' | 'offer' | 'rejected'

export type Application = {
  id:         string
  job_title:  string
  company?:   string
  platform?:  string
  job_url?:   string
  status:     AppStatus
  notes?:     string
  applied_at?: string
  position:   number
  cv_id?:     string
}

export type NewCardForm = {
  job_title:  string
  company:    string
  job_url:    string
  notes:      string
  applied_at: string
}

// Factory: retorna um form vazio com a data de hoje pré-preenchida
export function emptyForm(): NewCardForm {
  return {
    job_title:  '',
    company:    '',
    job_url:    '',
    notes:      '',
    applied_at: new Date().toISOString().split('T')[0],
  }
}
