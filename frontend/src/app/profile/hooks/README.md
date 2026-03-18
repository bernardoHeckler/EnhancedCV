# `hooks/`

## `useProfile`

Hook central da rota `/profile`.

### `setField<K>(key, value)`

Helper tipado para atualizar um campo do `ProfileForm`:
```ts
p.setField('fullName', 'João Silva')
p.setField('jobType', ['CLT', 'Remoto'])
```
O TypeScript garante que `key` é uma chave válida e `value` tem o tipo correto.

### Upload de avatar

O fluxo tem 5 passos sequenciais com tratamento de erro em cada um:
1. Preview imediato (antes do upload) — UX responsiva
2. Upload para Supabase Storage
3. Cache bust via `?t=timestamp` — evita imagem antiga em cache
4. POST da URL para o backend
5. Rollback do preview se o upload falhar
