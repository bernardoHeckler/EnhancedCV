/**
 * frontend/src/middleware.ts
 *
 * Guard de rotas do Next.js.
 * Migrado de @supabase/auth-helpers-nextjs para @supabase/ssr.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

const PUBLIC_ROUTES  = ['/auth', '/auth/callback', '/auth/reset-password', '/auth/reset-callback']
const AUTH_ONLY_ROUTES = ['/auth']

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          req.cookies.set({ name, value, ...options } as any)
          res.cookies.set({ name, value, ...options } as any)
        },
        remove(name: string, options: CookieOptions) {
          req.cookies.set({ name, value: '', ...options } as any)
          res.cookies.set({ name, value: '', ...options } as any)
        },
      },
    }
  )

  const pathname = req.nextUrl.pathname

  // Ignora assets estáticos
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api')   ||
    pathname.includes('.')
  ) {
    return res
  }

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
  if (AUTH_ONLY_ROUTES.some(r => pathname.startsWith(r))) {
    const url = req.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
