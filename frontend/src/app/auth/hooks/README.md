# `hooks/`

## `useAuthForm`

Hook do formulário principal de autenticação.

Gerencia os 3 modos (`login`, `signup`, `forgot`) com um único conjunto de estado,
o que permite transições suaves sem remontar o componente.

### `switchMode(next)`

Função que troca o modo E limpa erro/success/password num único call.
Evitar chamar `setMode` + `reset()` separadamente em cada botão de troca.

### `translateError(msg)`

Mapeia mensagens de erro em inglês do Supabase para mensagens em português
amigáveis para o usuário. Centralizado no hook — se o Supabase mudar
o texto de um erro, só precisa atualizar aqui.
