# `constants/`

Configuração dos campos de links profissionais.

## `LINK_FIELDS`

Array de configuração para os 4 links fixos (LinkedIn, GitHub, Portfólio, Blog).

Cada item define: label, `key` (campo no `ProfileForm`), ícone, cor e placeholder.

### Por que constante e não JSX inline?

No componente original, os 4 links eram repetidos manualmente com estrutura idêntica.
Com `LINK_FIELDS`, `LinksCard` apenas itera sobre o array — adicionar um novo link
(ex: Twitter/X) é uma linha na constante, sem modificar o componente.
