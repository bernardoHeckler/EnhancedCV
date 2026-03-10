/**
 * frontend/src/lib/supabase.ts
 *
 * Versão corrigida — remove as options inválidas que causaram o erro de build.
 * createClientComponentClient do @supabase/auth-helpers-nextjs não aceita
 * options.auth.flowType — essa API é do createClient do supabase-js diretamente.
 *
 * O PKCE já é habilitado automaticamente pelo auth-helpers-nextjs >= 0.2.0.
 * Nenhuma configuração extra necessária.
 */

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const supabase = createClientComponentClient()
