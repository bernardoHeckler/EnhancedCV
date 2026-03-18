# `components/`

Componentes visuais do wizard `/generate`.

## Arquivos

| Arquivo | Tipo | Descrição |
|---------|------|-----------|
| `ProgressBar.tsx` | Visual puro | Barra de progresso com steps numerados e conectores |
| `steps/StepSource.tsx` | Visual puro | Seleção da fonte do currículo |
| `steps/StepUpload.tsx` | Visual puro | Dropzone + lista de CVs salvos |
| `steps/StepJob.tsx` | Visual puro | Formulário da descrição de vaga |
| `steps/StepGenerating.tsx` | Visual puro | Tela de loading da IA |
| `steps/StepResult.tsx` | Visual puro | Preview, editor markdown e exportação |

## Subpasta `steps/`

Separa os componentes de "passo do wizard" (que têm ciclo de vida ligado
ao fluxo) dos componentes de "UI geral" (`ProgressBar`).

Se outros wizards forem criados no projeto, `ProgressBar` pode ser
movido para `src/components/` como componente global.

## Padrão de comunicação

Todos os steps seguem o mesmo padrão:
- **Recebem dados** via props (nunca acessam o hook diretamente)
- **Emitem eventos** via callbacks nomeados `on + Verbo` (`onBack`, `onGenerate`...)
- **Não chamam a API** — isso é responsabilidade do hook

Isso torna cada step testável de forma isolada (basta mockar as props).
