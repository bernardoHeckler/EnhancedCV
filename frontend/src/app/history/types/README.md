# `types/`

Contratos de dados + utilitários de string da rota `/history`.

## Funções exportadas

| Função | Descrição |
|--------|-----------|
| `buildPdfFileName(cv)` | Gera nome do arquivo PDF com título + empresa |
| `buildMdFileName(cv)` | Gera nome do arquivo Markdown |

Centralizar a lógica de nome de arquivo evita divergências entre o nome gerado
no hook e o que seria gerado inline no componente.
