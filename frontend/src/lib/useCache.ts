/**
 * Cache simples em memória com stale-while-revalidate.
 * 
 * - Na primeira visita: busca na API, mostra skeleton enquanto carrega.
 * - Nas visitas seguintes: mostra dado em cache INSTANTANEAMENTE,
 *   atualiza em background sem mostrar skeleton.
 * - Cache expira após `ttl` ms (padrão: 60s para stats do dashboard).
 */

type CacheEntry<T> = { data: T; fetchedAt: number }

const store = new Map<string, CacheEntry<any>>()

export async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl = 60_000,   // 60 segundos
): Promise<{ data: T; fromCache: boolean }> {
  const cached = store.get(key)
  const now    = Date.now()

  // Cache válido — retorna imediatamente
  if (cached && now - cached.fetchedAt < ttl) {
    return { data: cached.data, fromCache: true }
  }

  // Cache expirado mas existe — retorna o stale enquanto revalida
  if (cached) {
    // Revalida em background sem bloquear
    fetcher().then(data => store.set(key, { data, fetchedAt: Date.now() })).catch(() => {})
    return { data: cached.data, fromCache: true }
  }

  // Sem cache — busca e armazena
  const data = await fetcher()
  store.set(key, { data, fetchedAt: now })
  return { data, fromCache: false }
}

export function invalidateCache(key: string) {
  store.delete(key)
}

export function invalidateCachePrefix(prefix: string) {
  for (const k of store.keys()) {
    if (k.startsWith(prefix)) store.delete(k)
  }
}
