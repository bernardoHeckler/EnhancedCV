# `types/`

Contratos de dados + definição da **máquina de estados** do wizard `/generate`.

## O que fica aqui

| Export | Descrição |
|--------|-----------|
| `Step` | Union type dos steps válidos do wizard |
| `Source` | Union type das fontes de CV (`profile`, `pdf`, `both`) |
| `CVFile` | Shape do CV retornado pela API |
| `STEPS_MAP` | Mapeamento step → índice numérico (usado pela ProgressBar) |
| `STEP_LABELS` | Labels dos steps para exibição |

## Por que `Step` como union type e não enum?

Union types (`'source' | 'upload' | ...`) são preferidos em TypeScript moderno porque:
- São mais simples de comparar (`step === 'job'` vs `Step.Job`)
- Funcionam diretamente como strings no JSX (sem conversão)
- O TypeScript exige que todos os casos sejam cobertos em switch/if exaustivo
