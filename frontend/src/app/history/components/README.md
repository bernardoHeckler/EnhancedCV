# `components/`

Componentes da rota `/history`.

## Arquivos

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `CVCard.tsx` | Interativo | Card com info da vaga, botões e preview expansível |
| `HistorySkeleton.tsx` | Visual puro | Placeholder de loading com 3 cards animados |

## Padrão adotado

`CVCard` recebe callbacks (`onToggle`, `onExportPDF`, `onDownloadMd`) e nunca
acessa o hook ou a API diretamente. Isso permite renderizar um card isolado
em testes sem precisar mockar Supabase ou fetch.
