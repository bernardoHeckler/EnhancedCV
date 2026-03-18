# `/app/history`

Rota de **histórico de CVs gerados** do EnhancedCV.

Lista todos os CVs criados pelo usuário, com preview expansível e opções de export.

---

## Estrutura de arquivos

```
history/
├── page.tsx                     ← entry point: layout + orquestração (THIN)
├── types/
│   └── index.ts                 ← GeneratedCV, PLATFORM_COLORS, helpers de filename
├── hooks/
│   └── useHistory.ts            ← fetch, expand, exportPDF, downloadMd
└── components/
    ├── CVCard.tsx               ← card de um CV com ações e preview expansível
    └── HistorySkeleton.tsx      ← placeholder de loading
```

---

## Fluxo de dados

```
useHistory
  └── GET /cv/generated  →  lista de CVs
        ↓
  CVCard (por item)
    ├── onExportPDF  → exportCVtoPDF (captura DOM pelo id)
    └── onDownloadMd → Blob download
```

---

## Nota sobre PLATFORM_COLORS

`PLATFORM_COLORS` está duplicada em `app/dashboard/constants/` e aqui.
Se uma **terceira rota** precisar dessas cores, mova para `src/constants/platformColors.ts`.
Duplicação pontual é aceitável; triplicação é o sinal para extrair.

---

## Dependências externas

| Dependência | Uso |
|-------------|-----|
| `@/lib/supabase` | Auth session |
| `@/lib/exportPdf` | `exportCVtoPDF` (captura DOM como PDF) |
| `@/components/CVPreview` | Renderiza markdown do CV |
| `NEXT_PUBLIC_API_URL` | Base URL da API FastAPI |
