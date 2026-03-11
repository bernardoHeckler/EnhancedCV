/**
 * frontend/src/app/auth/callback/route.ts
 * PKCE flow — login, confirmação de email e reset de senha.
 */

export const dynamic = 'force-dynamic'

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

function makeClient() {
  const store = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return store.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) {
          try { store.set({ name, value, ...options }) } catch {}
        },
        remove(name: string, options: CookieOptions) {
          try { store.set({ name, value: '', ...options }) } catch {}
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

  if (error) {
    const errorCode = url.searchParams.get('error_code') ?? ''
    if (errorCode === 'otp_expired' || error === 'access_denied') {
      return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
    return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(error)}`)
  }

  if (!code) return NextResponse.redirect(`${origin}/auth`)

  const supabase = makeClient()

  // Verifica sessão existente antes do exchange — evita rate limit por double-invoke
  const { data: { session: existing } } = await supabase.auth.getSession()

  if (!existing) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) {
      console.error('[callback] exchange error:', exchangeError.message)
      const { data: { session: fallback } } = await supabase.auth.getSession()
      if (fallback) return NextResponse.redirect(`${origin}${await dest(supabase, fallback.user.id, type)}`)
      if (type === 'recovery') return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
      return NextResponse.redirect(`${origin}/auth?error=invalid_token`)
    }
  }

  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.redirect(`${origin}/auth`)

  return NextResponse.redirect(`${origin}${await dest(supabase, session.user.id, type)}`)
}

async function dest(
  supabase: ReturnType<typeof makeClient>,
  userId: string,
  type: string | null
): Promise<string> {
  if (type === 'recovery') return '/auth/reset-password'
  const { data: profile } = await supabase
    .from('profiles').select('onboarding_done').eq('id', userId).maybeSingle()
  return profile?.onboarding_done ? '/dashboard' : '/onboarding'
}
