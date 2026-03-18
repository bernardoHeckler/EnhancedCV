# `hooks/`

Hooks React locais da rota `/analysis`.

## Arquivos

| Arquivo | Responsabilidade |
|---------|-----------------|
| `useAnalysisApi.ts` | Centraliza todos os fetches para a API do backend |

## Padrão adotado

Hooks de API retornam **funções assíncronas** (não disparam automaticamente).
Quem decide quando chamar e como tratar o estado é o componente consumidor.

Isso permite:
- Fácil mock em testes (`vi.mock('../hooks/useAnalysisApi')`)
- Reutilização em múltiplos componentes sem duplicar a lógica de autenticação
- Componentes de UI focados apenas em renderização e estado local

## Autenticação

Todos os métodos do `useAnalysisApi` chamam internamente `getToken()`,
que obtém o JWT da sessão Supabase e redireciona para `/` se expirado.
