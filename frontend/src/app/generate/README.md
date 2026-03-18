# `/app/generate`

Rota do **wizard de geração de CV** com IA do EnhancedCV.

Fluxo multi-step guiado:
```
source → upload → job → generating → result
```

---

## Estrutura de arquivos

```
generate/
├── page.tsx                         ← entry point: conecta hook ↔ steps (THIN)
├── types/
│   └── index.ts                     ← Step, Source, CVFile + STEPS_MAP
├── constants/
│   └── index.ts                     ← PLATFORMS, SOURCE_CARDS
├── hooks/
│   └── useGenerateCV.ts             ← todo o estado e lógica do wizard
└── components/
    ├── ProgressBar.tsx              ← barra de progresso com steps numerados
    └── steps/
        ├── StepSource.tsx           ← step 1: seleção de fonte
        ├── StepUpload.tsx           ← step 2: upload/seleção de PDF
        ├── StepJob.tsx              ← step 3: formulário da vaga
        ├── StepGenerating.tsx       ← tela de loading da IA
        └── StepResult.tsx           ← step 4: preview + exportação
```

---

## Fluxo de dados

```
useGenerateCV (hook central)
  ├── listCVs()                    → savedCVs
  ├── GET /pro-profile/snapshot    → hasProfile
  ├── uploadCV(file)               → selectedCV
  ├── POST /cv/generate            → generatedMd
  └── exportCVtoPDF()              → download PDF
```

Todas as transições de step passam pelo hook — os componentes de step
recebem apenas callbacks tipados (`onBack`, `onContinue`, etc.)
e nunca chamam a API diretamente.

---

## Dependências externas

| Dependência | Uso |
|-------------|-----|
| `react-dropzone` | Upload de PDF com drag & drop |
| `@/lib/supabase` | Auth session |
| `@/lib/api` | `uploadCV`, `listCVs` |
| `@/lib/exportPdf` | `exportCVtoPDF` |
| `@/components/CVPreview` | Renderização do markdown gerado |
| `NEXT_PUBLIC_API_URL` | Base URL da API FastAPI |

---

## Decisões de arquitetura

- **`useGenerateCV` como estado central**: o wizard tem estado *compartilhado entre steps*
  (`selectedCV`, `source`, `jobTitle`...). Um único hook evita prop drilling profundo
  sem precisar de Context API.
- **Steps como componentes puros**: cada step recebe apenas o que precisa via props
  e emite eventos via callbacks — nenhum step chama a API diretamente.
- **`steps/` como subpasta**: separa componentes de "passo do wizard" dos componentes
  de "UI geral" (como `ProgressBar`), que pode ser reutilizado em outros wizards.
- **Máquina de estados explícita**: `STEPS_MAP` e o tipo `Step` tornam as transições
  auditáveis — o TypeScript avisa se um step inválido for usado.
