# `hooks/`

Hooks React locais da rota `/dashboard`.

## Arquivos

| Arquivo | Responsabilidade |
|---------|-----------------|
| `useDashboardData.ts` | Busca todos os dados necessários para o dashboard |

## Estratégia de cache

O hook usa `fetchWithCache` com TTLs diferentes por fonte:

| Dado | TTL | Motivo |
|------|-----|--------|
| Perfil (nome, avatar) | 5 min | Muda raramente |
| Dashboard stats | 60 s | Pode mudar após gerar um CV |
| Seções faltantes | 5 min | Muda após editar o perfil |

Se `fromCache: true`, o loading é liberado imediatamente — a UI aparece
instantaneamente para o usuário na segunda visita.
