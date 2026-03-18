// ── types/index.ts ────────────────────────────────────────────────────────
// Tipos da rota /auth e sub-rotas.

// Modos do formulário de autenticação principal
export type Mode = 'login' | 'signup' | 'forgot'

// Estados da página de redefinição de senha
// ⚙️  PageState como state machine:
//   loading → ready (sessão válida)
//   loading → expired (sem sessão ou link inválido)
//   ready → success (senha atualizada)
export type PageState = 'loading' | 'ready' | 'expired' | 'success'
