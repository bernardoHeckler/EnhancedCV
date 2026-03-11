/**
 * frontend/src/app/auth/reset-callback/route.ts
 * Rota exclusiva para recuperação de senha.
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
  const error  = url.searchParams.get('error')
  const origin = url.origin

  if (error || !code) {
    return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
  }

  const supabase = makeClient()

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
