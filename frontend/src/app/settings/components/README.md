# `components/`

Componentes visuais puros da rota `/settings`.

## Arquivos

| Arquivo | Descrição |
|---------|-----------|
| `RouteCard.tsx` | Card de uma tarefa: modelo primário, fallback e parâmetros |
| `LimitsLegend.tsx` | Legenda com limites RPD por modelo (dados de `constants/`) |

Ambos são **visuais puros** — sem estado próprio, sem efeitos, sem chamadas de API.
Recebem dados via props ou leem de constantes diretamente.
