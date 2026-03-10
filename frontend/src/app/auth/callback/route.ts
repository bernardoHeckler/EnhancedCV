/**
 * frontend/src/app/auth/callback/route.ts
 *
 * No PKCE flow, o Supabase sempre redireciona para cá com ?code=XXX.
 * Isso vale para: OAuth, confirmação de email E reset de senha.
 * 
 * O `type` vem na query string quando é recovery:
 * /auth/callback?code=XXX&type=recovery
 */

import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code  = requestUrl.searchParams.get('code')
  const type  = requestUrl.searchParams.get('type')
  const error = requestUrl.searchParams.get('error')
  const origin = requestUrl.origin

  // Erro vindo do Supabase
  if (error) {
    const errorCode = requestUrl.searchParams.get('error_code') ?? ''
    if (errorCode === 'otp_expired' || error === 'access_denied') {
      return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
    }
    return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(error)}`)
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/auth`)
  }

  const supabase = createRouteHandlerClient({ cookies })

  try {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) {
      console.error('[callback] exchange error:', exchangeError.message)
      if (type === 'recovery') {
        return NextResponse.redirect(`${origin}/auth/reset-password?expired=true`)
      }
      return NextResponse.redirect(`${origin}/auth?error=invalid_token`)
    }
  } catch (err) {
    console.error('[callback] unexpected:', err)
    return NextResponse.redirect(`${origin}/auth`)
  }

  // Reset de senha → vai para a página de nova senha com sessão estabelecida
  if (type === 'recovery') {
    return NextResponse.redirect(`${origin}/auth/reset-password`)
  }

  // Login / confirmação de email → checa onboarding
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return NextResponse.redirect(`${origin}/auth`)

  const { data: profile } = await supabase
    .from('profiles')
    .select('onboarding_done')
    .eq('id', session.user.id)
    .maybeSingle()

  return NextResponse.redirect(
    `${origin}${profile?.onboarding_done ? '/dashboard' : '/onboarding'}`
  )
}
