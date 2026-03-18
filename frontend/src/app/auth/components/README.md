# `components/`

Componentes visuais compartilhados dentro da rota `/auth`.

## `GoogleIcon.tsx`

SVG inline do logo Google para o botão OAuth.
Extraído do `page.tsx` onde estava inline — componente visual puro.

## `PasswordStrengthBar.tsx`

Dois componentes exportados:

| Componente | Usado em |
|------------|----------|
| `PasswordStrengthBar` | `page.tsx` (signup) + `reset-password/page.tsx` |
| `PasswordCriteriaList` | `page.tsx` (signup apenas) |

Ambos dependem de `../lib/passwordStrength` para os cálculos.
