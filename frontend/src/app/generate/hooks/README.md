# `hooks/`

Hook central do wizard `/generate`.

## `useGenerateCV`

Gerencia **todo o estado e lógica** do wizard em um único hook.

### Por que um hook único (e não um por step)?

O wizard tem estado *compartilhado entre steps*:
- `source` (definido no step 1) afeta o payload enviado no step 3
- `selectedCV` (step 2) é consumido no step 3 e no payload da geração
- `jobTitle` e `company` (step 3) são usados no nome do arquivo PDF (resultado)

Com hooks separados por step, esse estado precisaria de prop drilling profundo
ou Context API. Um único hook é mais simples e direto para este caso.

### O que o hook expõe

- Estado de navegação: `step`, `source`, `error`
- Estado dos formulários: `jobDescription`, `jobTitle`, `company`, `platform`
- Dados carregados: `savedCVs`, `hasProfile`, `selectedCV`
- Resultado: `generatedMd`, `showPreview`, `exporting`
- Ações: `handleGenerate`, `handleExportPDF`, `handleDownloadMd`, `handleReset`
- Dropzone: objeto completo do `useDropzone` (passado para `StepUpload`)
