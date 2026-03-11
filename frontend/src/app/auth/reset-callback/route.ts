/**
 * frontend/src/app/auth/reset-callback/route.ts
 *
 * Rota exclusiva para recuperação de senha.
 *
 * FIXES:
 *   1. force-dynamic: impede Next.js de pré-renderizar/cachear o handler
 *   2. Verifica sessão existente ANTES do exchange para evitar rate limit
 */

export const dynamic = 'force-dynamic'

import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const url    = new URL(request.url)
  const code   = url.searchParams.get('code')
  const error  = url.searchParams.get('error')
  const origin = url.origin

  if (error) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  const supabase = createRouteHandlerClient({ cookies })

  // Verifica sessão existente antes do exchange
  const { data: { session: existingSession } } = await supabase.auth.getSession()

  if (!existingSession) {
    try {
      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

      if (exchangeError) {
        console.error('[reset-callback] exchange error:', exchangeError.message)

        // Tenta recuperar sessão de invocação anterior
        const { data: { session: fallback } } = await supabase.auth.getSession()
        if (fallback) {
          return NextResponse.redirect(`${origin}/auth/reset-password`)
        }

        return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
      }
    } catch (err) {
      console.error('[reset-callback] unexpected:', err)
      return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/reset-password`)
}
