# `types/`

Tipos e valores iniciais do wizard `/onboarding`.

## `PrefilledKeys`

`Set<keyof FormData>` — rastreia campos pré-preenchidos via OAuth.

Por que um `Set` e não um array ou boolean?
- `Set.has(key)` é O(1) — eficiente para verificações frequentes nos componentes
- Permite verificar qualquer campo individualmente (`prefilled.has('city')`)
- Um `boolean` único não permitiria saber *qual* campo foi preenchido

## `TEXT_FIELDS`

Array com os campos de texto simples do perfil.
Usado no loop de pré-preenchimento do hook para evitar código repetitivo por campo.
