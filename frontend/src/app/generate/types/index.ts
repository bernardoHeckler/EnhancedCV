// ── types/index.ts ────────────────────────────────────────────────────────
// Contratos de dados + definição da máquina de estados do wizard /generate.
//
// ⚙️  Conceito: State Machine
// O wizard tem steps fixos com transições definidas:
//   source → upload → job → generating → result
//                 ↑______________|  (voltar)
//
// Usar um tipo literal union (Step) garante que o TypeScript
// avise se tentarmos ir para um step inválido.

export type Step = 'source' | 'upload' | 'job' | 'generating' | 'result'
export type Source = 'profile' | 'pdf' | 'both'

export type CVFile = {
  id: string
  file_name: string
  created_at: string
}

// Mapeamento step → índice numérico usado pela ProgressBar
export const STEPS_MAP: Record<Step, number> = {
  source:     0,
  upload:     1,
  job:        2,
  generating: 2,  // "generating" é visualmente o mesmo índice que "job"
  result:     3,
}

export const STEP_LABELS = ['Fonte', 'CV base', 'Vaga', 'Resultado']
