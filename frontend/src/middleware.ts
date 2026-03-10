/**
 * frontend/src/middleware.ts
 *
 * Guard de rotas do Next.js.
 * Executa no Edge antes de qualquer página ser renderizada.
 *
 * Regras:
 * - Não autenticado → /auth
 * - Autenticado + onboarding_done=false → /onboarding
 * - Autenticado + onboarding_done=true  → acessa normalmente
 *
 * IMPORTANTE: middleware não tem acesso ao backend FastAPI.
 * Usa apenas o cookie de sessão do Supabase para checar autenticação,
 * e o localStorage não está disponível no Edge.
 *
 * A verificação de onboarding_done é feita no próprio /dashboard
 * via componente client — o middleware só bloqueia rotas protegidas
 * para usuários não autenticados.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'

// Rotas que NÃO precisam de autenticação
const PUBLIC_ROUTES = [
  '/auth',
  '/auth/callback',
  '/auth/reset-password',
]

// Rotas que autenticados NÃO devem ver (ex: já logado, não vai pra /auth)
const AUTH_ONLY_ROUTES = ['/auth']

export async function middleware(req: NextRequest) {
  const res      = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  const pathname = req.nextUrl.pathname

  // Ignora assets estáticos e API routes do Next.js
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api')   ||
    pathname.includes('.')
  ) {
    return res
  }

  // Verifica sessão
  const { data: { session } } = await supabase.auth.getSession()

  const isPublic = PUBLIC_ROUTES.some(r => pathname.startsWith(r))

  // Sem sessão → redireciona para /auth (exceto rotas públicas)
  if (!session) {
    if (isPublic) return res
    const url = req.nextUrl.clone()
    url.pathname = '/auth'
    return NextResponse.redirect(url)
  }

  // Com sessão → não deixa voltar para /auth
  if (session && AUTH_ONLY_ROUTES.some(r => pathname.startsWith(r))) {
    const url = req.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return res
}

export const config = {
  matcher: [
    /*
     * Aplica em todas as rotas exceto:
     * - _next/static (arquivos estáticos)
     * - _next/image (otimização de imagem)
     * - favicon.ico
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
