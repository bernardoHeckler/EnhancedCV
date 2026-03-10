/**
 * frontend/src/app/auth/reset-callback/route.ts
 *
 * Rota exclusiva para o fluxo de recuperação de senha.
 * Separada do /auth/callback principal para evitar conflito
 * de query strings no whitelist do Supabase.
 *
 * SUPABASE REDIRECT URL A ADICIONAR:
 *   https://enhanced-cv-iota.vercel.app/auth/reset-callback
 */

import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code  = requestUrl.searchParams.get('code')
  const error = requestUrl.searchParams.get('error')
  const origin = requestUrl.origin

  // Supabase mandou erro (token expirado, link já usado, etc.)
  if (error) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  const supabase = createRouteHandlerClient({ cookies })

  try {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) {
      console.error('[reset-callback] exchangeCodeForSession error:', exchangeError.message)
      return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
  } catch (err) {
    console.error('[reset-callback] unexpected error:', err)
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  // Sessão estabelecida com sucesso → vai para a página de nova senha
  return NextResponse.redirect(`${origin}/auth/reset-password`)
}
