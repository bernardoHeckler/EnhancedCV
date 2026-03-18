# `lib/`

Funções puras e utilitários server-side da rota `/auth`.

## `passwordStrength.ts`

`getPasswordStrength(pwd)` retorna `{ score, label, color }`.
Estava duplicada em `page.tsx` e `reset-password/page.tsx` com nomes diferentes
(`getPasswordStrength` e `getStrength`) — mesma lógica, dois lugares.
Centralizar aqui garante consistência.

## `supabaseServerClient.ts`

`makeSupabaseServerClient()` cria um cliente Supabase server-side com cookies.
Estava duplicada em `callback/route.ts` e `reset-callback/route.ts`.

⚠️ **SERVER-ONLY** — nunca importe em componentes `'use client'`.
