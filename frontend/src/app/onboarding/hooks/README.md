# `hooks/`

## `useOnboarding`

Hook central do wizard. Responsabilidades:

1. **Verificar sessão** → redireciona se não autenticado
2. **Carregar perfil** → detecta se onboarding já foi concluído
3. **Pré-preencher OAuth** → popula `form` e `prefilled` com dados existentes
4. **Gerenciar form** → `setField`, `toggleJobType`
5. **Validar por step** → `canAdvance()` controla o botão "Próximo"
6. **Salvar** → PUT + POST complete-onboarding + redirect

### `canAdvance()` por step

| Step | Condição |
|------|----------|
| 1 — Identificação | `full_name.trim().length >= 2` |
| 2 — Localização | `true` (tudo opcional) |
| 3 — Tipo de vaga | `job_type.length > 0` |
| 4 — Links | `true` (tudo opcional) |
