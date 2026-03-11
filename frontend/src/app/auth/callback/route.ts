/**
 * frontend/src/app/auth/callback/route.ts
 *
 * PKCE flow — Supabase redireciona aqui com ?code=XXX após:
 *   - Login / confirmação de e-mail
 *   - Reset de senha (?type=recovery)
 */

export const dynamic = 'force-dynamic'

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

function makeSupabaseClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          try { cookieStore.set({ name, value, ...options }) } catch {}
        },
        remove(name: string, options: CookieOptions) {
          try { cookieStore.set({ name, value: '', ...options }) } catch {}
        },
      },
    }
  )
}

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

  const supabase = makeSupabaseClient()

  // 3. Verifica sessão existente — evita double-exchange e rate limit
  const { data: { session: existingSession } } = await supabase.auth.getSession()

  if (!existingSession) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

    if (exchangeError) {
      console.error('[callback] exchange error:', exchangeError.message)

      // Tenta recuperar sessão criada por invocação anterior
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
  }

  // 4. Sessão estabelecida — decide destino
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.redirect(`${origin}/auth`)

  const destination = await resolveDestination(supabase, session.user.id, type)
  return NextResponse.redirect(`${origin}${destination}`)
}

async function resolveDestination(
  supabase: ReturnType<typeof makeSupabaseClient>,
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
