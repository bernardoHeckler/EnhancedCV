/**
 * frontend/src/app/auth/reset-callback/route.ts
 * Rota exclusiva para recuperação de senha.
 *
 * Separada de /auth/callback para evitar que o `type === 'recovery'`
 * precise ser tratado junto com login e confirmação de email.
 */

export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { makeSupabaseServerClient } from '../lib/supabaseServerClient'

export async function GET(request: NextRequest) {
  const url    = new URL(request.url)
  const code   = url.searchParams.get('code')
  const error  = url.searchParams.get('error')
  const origin = url.origin

  // Qualquer erro ou ausência de code → link inválido/expirado
  if (error || !code) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  const supabase = makeSupabaseServerClient()

  const { data: { session: existing } } = await supabase.auth.getSession()

  if (!existing) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) {
      console.error('[reset-callback] exchange error:', exchangeError.message)
      const { data: { session: fallback } } = await supabase.auth.getSession()
      if (!fallback) return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/reset-password`)
}
