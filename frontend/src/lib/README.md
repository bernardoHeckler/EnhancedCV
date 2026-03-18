# Lib — Utilitários e Clientes

Funções e configurações compartilhadas entre componentes e páginas.

---

## `supabase.ts`

Cliente Supabase para uso em **Client Components** (browser).

```typescript
import { supabase } from '@/lib/supabase'

// Exemplo de uso
const { data: { session } } = await supabase.auth.getSession()
```

Usa `createBrowserClient` do `@supabase/ssr`. Configurado com as variáveis `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> Para uso em **Route Handlers** (server-side), usar `createServerClient` diretamente — ver `auth/callback/route.ts`.

---

## `api.ts`

Cliente HTTP tipado para os endpoints do backend FastAPI.

```typescript
import { uploadCV, listCVs } from '@/lib/api'

const cv = await uploadCV(file)        // POST /cv/upload
const cvs = await listCVs()           // GET /cv/list
```

Funções disponíveis:
- `uploadCV(file: File)` — envia PDF e retorna metadados
- `listCVs()` — lista CVs base enviados pelo usuário

Todas as funções obtêm o token automaticamente via `supabase.auth.getSession()` antes de cada request.

---

## `exportPdf.ts`

Exporta o preview do CV renderizado para um arquivo `.pdf`.

```typescript
await exportCVtoPDF('cv-result-preview', 'CV_Empresa.pdf')
```

Fluxo interno:
1. Captura o elemento HTML via `html2canvas` (alta resolução)
2. Converte para imagem PNG
3. Insere no PDF via `jsPDF` com margens A4
4. Dispara download no browser

> Dica: no diálogo de impressão do browser, desmarcar "Cabeçalhos e rodapés" para remover a URL e data automáticas.

---

## `useCache.ts`

Hook de cache em memória com TTL para evitar re-fetches desnecessários.

```typescript
const { data, fromCache } = await fetchWithCache(
  'dashboard-stats:user-id',
  async () => fetch(...).then(r => r.json()),
  60_000  // TTL em ms (60 segundos)
)
```

- Cache em `Map` na memória do browser (reset ao recarregar a página)
- `fromCache: true` quando o dado veio do cache
- `fromCache: false` quando fez a chamada real
- Usado no dashboard para evitar múltiplas chamadas ao backend

---

## `profileEvents.ts`

Sistema de eventos para sincronizar o estado do perfil entre componentes sem prop drilling.

```typescript
import { emitProfileUpdate, onProfileUpdate } from '@/lib/profileEvents'

// Emitir após salvar
emitProfileUpdate()

// Ouvir em outro componente
const unsub = onProfileUpdate(() => refetchProfile())
```

Usado para atualizar o QuickStart e o header quando o perfil é editado no `/pro-profile`.
