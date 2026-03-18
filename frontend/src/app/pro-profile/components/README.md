# `components/`

Componentes da rota `/pro-profile`.

## Estrutura

```
components/
├── ProfileSidebar.tsx    ← drawer mobile + sticky desktop
├── ImportCVModal.tsx     ← modal de importação (usa useImportCV)
├── ui/
│   └── index.tsx         ← TagInput, AchievementInput, SaveBar, SectionWrapper
└── sections/
    └── index.tsx         ← 7 seções de formulário
```

## `ui/` — componentes de base

Reutilizáveis dentro da rota. Se algum for usado em outra rota, mova para `src/components/`.

## `sections/` — formulários das seções

As 7 seções seguem o mesmo contrato de props (`SectionProps`):
- Recebem `data`, `updateList`, `addItem`, `removeItem`, `sec`, `onSave`
- Não têm estado próprio — são controladas pelo hook
- Agrupadas em `index.tsx` por seguirem o mesmo padrão

**Quando extrair uma seção para arquivo próprio?**
Se precisar de lógica local (ex: sub-formulário com validação própria, auto-save por item).
