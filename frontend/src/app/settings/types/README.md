# `types/`

Tipos + utilitário de cor da rota `/settings`.

## `modelColor(name)`

Função pura que mapeia o nome de um modelo Gemini para classes Tailwind de cor.
Usa pattern matching no número da versão ("2.5", "2.0", "1.5").

Fica em `types/` porque depende diretamente dos dados de `RouteItem`
e não tem estado React.
