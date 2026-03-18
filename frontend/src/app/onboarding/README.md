# `/app/onboarding`

Wizard de **primeiro acesso** do EnhancedCV.

4 steps: Identificação → Localização → Tipo de vaga → Links profissionais.
Pré-preenche campos com dados vindos do OAuth (Google/GitHub) e exibe badge "Auto".

---

## Estrutura de arquivos

```
onboarding/
├── page.tsx                         ← shell do wizard + navegação
├── types/
│   └── index.ts                     ← FormData, PrefilledKeys, TEXT_FIELDS, EMPTY
├── constants/
│   └── index.ts                     ← STEPS, JOB_TYPES, STATES_BR, LINK_FIELDS
├── hooks/
│   └── useOnboarding.ts             ← estado + pré-preenchimento OAuth + save
└── components/
    ├── ui.tsx                       ← Input, AutoBadge, OnboardingStepper
    └── steps/
        └── index.tsx                ← 4 steps: Identification, Location, JobType, Links
```

---

## Fluxo de dados

```
useOnboarding
  ├── GET /profile/me (cache: no-store)
  │     ├── 404 → usuário novo, form vazio
  │     ├── onboarding_done = true → redirect /dashboard
  │     └── dados OAuth → pré-preenche form + popula PrefilledKeys
  ├── PUT /profile/me        → salva perfil
  └── POST /profile/me/complete-onboarding → marca como concluído
```

---

## `PrefilledKeys`

`Set<keyof FormData>` que rastreia quais campos vieram do OAuth.
Passado para cada step via props — os componentes usam `prefilled.has(campo)`
para decidir se mostram o badge `<AutoBadge />` ao lado do label.

---

## Diferença vs `/generate` (outro wizard)

| `/generate` | `/onboarding` |
|---|---|
| Steps com lógica de API própria | Steps puramente visuais |
| Estado centralizado por necessidade de API | Estado centralizado por pré-preenchimento OAuth |
| `steps/` separados por arquivo | `steps/` agrupados (todos pequenos) |
