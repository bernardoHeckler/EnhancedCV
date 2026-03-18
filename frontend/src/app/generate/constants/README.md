# `constants/`

Dados estáticos de UI do wizard `/generate`.

## O que fica aqui

| Export | Descrição |
|--------|-----------|
| `PLATFORMS` | Lista de plataformas de emprego disponíveis |
| `SOURCE_CARDS` | Configuração dos cards de seleção de fonte |

## Por que `SOURCE_CARDS` é uma constante e não JSX inline?

Os 3 cards de fonte (perfil, PDF, ambos) têm estrutura idêntica mas dados diferentes.
Mover os dados para uma constante permite que `StepSource.tsx` itere sobre eles,
eliminando repetição de código e facilitando adicionar novas fontes no futuro
sem modificar o componente.
