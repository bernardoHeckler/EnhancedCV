# `/app/pro-profile`

Rota do **editor de Perfil Profissional** do EnhancedCV.

Editor multi-seção com sidebar de navegação, importação de CV via PDF com extração por IA
e merge inteligente dos dados importados.

---

## Estrutura de arquivos

```
pro-profile/
├── page.tsx                          ← entry point: layout + roteamento de seção
├── types/
│   └── index.ts                      ← todos os tipos + toMonthInput() + countItems()
├── constants/
│   └── index.ts                      ← opções de selects, SECTIONS config, EMPTY_*, INITIAL_DATA
├── lib/
│   └── mergeImport.ts                ← lógica de merge importação ↔ perfil existente
├── hooks/
│   ├── useProProfile.ts              ← estado central + fetch + save + helpers de lista
│   └── useImportCV.ts                ← estado e lógica do modal de importação
└── components/
    ├── ProfileSidebar.tsx            ← sidebar navegável (drawer mobile / sticky desktop)
    ├── ImportCVModal.tsx             ← modal de upload/extração/preview
    ├── ui/
    │   └── index.tsx                 ← TagInput, AchievementInput, SaveBar, SectionWrapper
    └── sections/
        └── index.tsx                 ← 7 seções de formulário (Target, Skills, Exp, Proj, Edu, Cert, Lang)
```

---

## Fluxo de dados

```
useProProfile
  └── GET /pro-profile/snapshot        → carrega dados existentes
  └── POST /pro-profile/wizard/save    → salva seção completa

useImportCV (independente)
  └── POST /pro-profile/extract        → extrai dados do PDF via IA
        ↓
  onImport(data) → mergeImportedData() → setData()
```

---

## Decisões de arquitetura

- **`lib/mergeImport.ts`**: a lógica de merge é complexa e testável independentemente.
  Isolar em `lib/` (e não em `hooks/`) sinaliza que é uma função pura sem estado React.

- **`useImportCV` separado**: o modal tem ciclo de vida independente do formulário
  (pode ser aberto/fechado sem afetar os dados do perfil).

- **`components/ui/`**: componentes reutilizáveis dentro da rota. Se `TagInput`
  for usado em outra rota, mova para `src/components/`.

- **`components/sections/index.tsx`**: as 7 seções agrupadas porque seguem o
  mesmo padrão e são sempre importadas juntas. Se uma crescer, extraia.

- **`tokenRef`**: cache do JWT para evitar múltiplos `supabase.auth.getSession()`
  durante saves rápidos consecutivos.
