# `hooks/`

## `useSettings`

Hook mínimo de fetch para a rota read-only `/settings`.

Responsabilidade única: autenticar e buscar `GET /models/config`.

Por ser read-only, não há `setSaving`, `setError` de mutation, optimistic
updates ou qualquer lógica de escrita. Se a rota evoluir para permitir
edição dos modelos, expanda este hook com as ações necessárias.
