# `lib/`

Funções puras sem estado React.

## `mergeImport.ts`

Implementa a estratégia de merge entre perfil existente e dados importados via PDF.

### Por que `lib/` e não `hooks/` ou `utils/`?

- `hooks/` — para lógica com estado React (`useState`, `useEffect`)
- `lib/` — para funções puras testáveis sem React
- `utils/` — para helpers genéricos do projeto inteiro

`mergeImportedData` é uma função pura: recebe dois objetos, retorna um objeto.
Pode ser testada com simples `assertEqual` sem precisar montar componentes.

### Estratégia por tipo de dado

| Dado | Estratégia |
|------|-----------|
| skills, projects, certs, languages | Deduplica por nome (case-insensitive) |
| experiences, education | Se vazio: substitui. Se tem dados: concatena |
| target_jobs | Só substitui se todos os campos estavam vazios |
