# `hooks/`

Hook da rota `/history`.

## `useHistory`

Gerencia toda a lógica da página:

- **Fetch**: carrega CVs do backend na montagem
- **Expand**: controla qual card está aberto (um por vez via `expanded: string | null`)
- **Export PDF**: expande o card → aguarda DOM → aciona `exportCVtoPDF`
- **Download MD**: cria Blob e aciona download via `<a>` virtual

### Por que `exporting: string | null` em vez de `boolean`?

Com uma lista de cards, é necessário saber *qual* CV está exportando para
mostrar o spinner no botão correto — `boolean` não seria suficiente.
O mesmo padrão vale para `expanded`.
