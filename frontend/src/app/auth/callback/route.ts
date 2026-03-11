/**
 * frontend/src/app/auth/callback/route.ts
 *
 * PKCE flow — Supabase redireciona aqui com ?code=XXX após:
 *   - Login / confirmação de e-mail
 *   - Reset de senha (?type=recovery)
 *
 * FIXES:
 *   1. force-dynamic: impede Next.js de pré-renderizar/cachear o handler
 *   2. Verifica sessão existente ANTES do exchange para evitar rate limit
 *      quando o Next.js invoca o handler duas vezes (StrictMode / HMR)
 */

export const dynamic = 'force-dynamic'

import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const url    = new URL(request.url)
  const code   = url.searchParams.get('code')
  const type   = url.searchParams.get('type')
  const error  = url.searchParams.get('error')
  const origin = url.origin

  // 1. Erro explícito do Supabase
  if (error) {
    const errorCode = url.searchParams.get('error_code') ?? ''
    if (errorCode === 'otp_expired' || error === 'access_denied') {
      return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
    return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(error)}`)
  }

  // 2. Sem code
  if (!code) {
    return NextResponse.redirect(`${origin}/auth`)
  }

  const supabase = createRouteHandlerClient({ cookies })

  // 3. Verifica se sessão já existe — evita double-exchange
  const { data: { session: existingSession } } = await supabase.auth.getSession()

  if (!existingSession) {
    try {
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

      if (exchangeError) {
        console.error('[callback] exchange error:', exchangeError.message)

        // Tenta recuperar sessão que pode ter sido criada por invocação anterior
        const { data: { session: fallback } } = await supabase.auth.getSession()
        if (fallback) {
          return NextResponse.redirect(
            `${origin}${await resolveDestination(supabase, fallback.user.id, type)}`
          )
        }

        if (type === 'recovery') {
          return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
        }
        return NextResponse.redirect(`${origin}/auth?error=invalid_token`)
      }
    } catch (err) {
      console.error('[callback] unexpected:', err)
      return NextResponse.redirect(`${origin}/auth`)
    }
  }

  // 4. Sessão estabelecida — decide destino
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.redirect(`${origin}/auth`)

  const destination = await resolveDestination(supabase, session.user.id, type)
  return NextResponse.redirect(`${origin}${destination}`)
}

async function resolveDestination(
  supabase: ReturnType<typeof createRouteHandlerClient>,
  userId: string,
  type: string | null
): Promise<string> {
  if (type === 'recovery') return '/auth/reset-password'

  const { data: profile } = await supabase
    .from('profiles')
    .select('onboarding_done')
    .eq('id', userId)
    .maybeSingle()

  return profile?.onboarding_done ? '/dashboard' : '/onboarding'
}
