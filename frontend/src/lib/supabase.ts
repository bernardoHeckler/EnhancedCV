/**
 * frontend/src/lib/supabase.ts
 *
 * Cliente Supabase para uso em Client Components.
 * Migrado de @supabase/auth-helpers-nextjs para @supabase/ssr.
 */

import { createBrowserClient } from '@supabase/ssr'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
