# `types/`

Tipos + constantes + utilitários da rota `/profile`.

## `ProfileForm`

Objeto único que agrupa todos os campos do formulário.

### Por que objeto e não useState por campo?

| N useState separados | ProfileForm (objeto) |
|----------------------|---------------------|
| 10 setters diferentes | 1 `setField(key, value)` |
| Reset = 10 chamadas | Reset = `setForm(INITIAL_FORM)` |
| Load = 10 atribuições | Load = `setForm({ ...dados })` |
| Difícil serializar | Fácil: `JSON.stringify(form)` |

## `getInitials(fullName)`

Função pura que extrai as iniciais do nome para o placeholder do avatar.
Fica em `types/` por depender do tipo `ProfileForm` e não ter estado.
