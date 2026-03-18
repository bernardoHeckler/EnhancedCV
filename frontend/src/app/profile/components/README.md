# `components/`

Componentes da rota `/profile`.

## Arquivos

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `ProfileSkeleton.tsx` | Visual puro | Placeholder de loading |
| `AvatarCard.tsx` | Visual + input | Card com foto e botão de upload |
| `LinksCard.tsx` | Visual + CRUD | Links fixos + outros links gerenciáveis |

## `AvatarCard`

Recebe `fileRef` do hook — não cria o ref internamente.
Isso permite que o hook controle quando limpar o input (`fileRef.current.value = ''`)
após o upload, sem que o componente precise saber disso.

## `LinksCard`

Itera sobre `LINK_FIELDS` para renderizar os campos fixos.
O CRUD de "outros links" recebe callbacks do hook — não tem estado próprio.
