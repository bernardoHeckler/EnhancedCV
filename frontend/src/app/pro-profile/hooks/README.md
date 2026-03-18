# `hooks/`

Dois hooks com responsabilidades bem distintas.

## `useProProfile` — estado central do perfil

Responsável por tudo relacionado aos dados do perfil:
- Fetch do snapshot ao montar
- `updateList / addItem / removeItem` — helpers imutáveis para arrays
- `saveSection` — salva o perfil inteiro a cada seção (a API aceita o payload completo)
- `handleImport` — aplica o merge e navega para a seção populada

## `useImportCV` — estado do modal de importação

Responsável apenas pelo fluxo de importação:
- Seleção/drag de arquivo
- Chamada à API de extração
- Preview dos dados extraídos

### Por que dois hooks?

O modal de importação pode ser fechado sem afetar os dados do formulário.
Com um hook único, fechar o modal limparia o estado do formulário — ou o hook
ficaria mais complexo para evitar isso.
