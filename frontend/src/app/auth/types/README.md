# `types/`

Tipos da rota `/auth`.

## `Mode`

Union type dos 3 modos do formulário principal.
Controla qual UI é exibida sem `boolean` flags separados.

## `PageState`

State machine da página `/reset-password`:
- `loading` → verifica sessão
- `ready` → formulário disponível
- `expired` → link inválido/expirado
- `success` → senha atualizada
