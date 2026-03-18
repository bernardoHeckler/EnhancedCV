# `types/`

Contratos de dados da rota `/analysis`.

## O que fica aqui

- **Tipos TypeScript** que espelham o shape retornado pela API (FastAPI/Pydantic)
- **Constantes de UI** (`STATUS_COLORS`, `SECTION_LABELS`, `BREAKDOWN_ORDER`)
- **Funções utilitárias puras** sem efeitos colaterais (`scoreColor`)

## Padrão adotado

Um único `index.ts` exporta tudo — evita imports com caminhos longos nos consumidores.

```ts
import { type AnalysisResult, scoreColor, BREAKDOWN_ORDER } from '../types'
```

## Por que separar tipos?

Tipos e constantes mudam por razões diferentes do código de UI (ex: o backend adiciona um campo novo).
Centralizar aqui faz com que a mudança seja feita num único lugar — princípio **DRY**.
