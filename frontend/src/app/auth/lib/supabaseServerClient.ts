// ── lib/supabaseServerClient.ts ───────────────────────────────────────────
// Cria um cliente Supabase com cookies para uso em Route Handlers (server-side).
//
// ⚙️  Por que `lib/` e não inline em cada route.ts?
// `makeClient` estava duplicada em `callback/route.ts` e `reset-callback/route.ts`.
// Centralizar garante que ambas usem exatamente a mesma configuração de cookies.
//
// ⚠️  Este arquivo é SERVER-ONLY — nunca importe em componentes 'use client'.

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function makeSupabaseServerClient() {
  const store = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string)                                    { return store.get(name)?.value },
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
