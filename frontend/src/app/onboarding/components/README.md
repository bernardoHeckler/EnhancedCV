# `components/`

Componentes do wizard `/onboarding`.

## `ui.tsx` — componentes base

| Componente | Descrição |
|------------|-----------|
| `Input` | Input estilizado com classes padrão do projeto |
| `AutoBadge` | Badge azul "Auto" com ícone Sparkles — indica campo pré-preenchido |
| `OnboardingStepper` | Barra de progresso com ícones por step |

## `steps/index.tsx` — 4 steps agrupados

| Componente | Obrigatório | Diferencial |
|------------|-------------|-------------|
| `StepIdentification` | Nome (≥2 chars) | Valida inline |
| `StepLocation` | — | Select de estados BR |
| `StepJobType` | ≥1 tipo | Recebe `toggleJobType` extra |
| `StepLinks` | — | Links fixos + CRUD outros links |

`StepJobType` recebe `toggleJobType` como prop extra porque a lógica de toggle
(add/remove do array) fica no hook — o step não implementa essa lógica.
