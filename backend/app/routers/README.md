# Routers — Endpoints da API

Cada arquivo representa um domínio da aplicação. Todos os routers são registrados em `main.py` com um prefixo de URL.

---

## Mapa de routers

| Arquivo | Prefixo | Responsabilidade |
|---------|---------|-----------------|
| `auth.py` | `/auth` | Status da autenticação |
| `profile.py` | `/profile` | Dados pessoais do usuário |
| `cv.py` | `/cv` | Upload de PDF e geração de CV com IA |
| `professional_profile.py` | `/pro-profile` | Experiências, skills, projetos, etc. |
| `analysis.py` | `/analysis` | Compatibilidade, sugestões, dashboard stats |
| `applications.py` | `/applications` | Kanban de candidaturas |
| `models.py` | `/models` | Configuração e status dos modelos de IA |

---

## Endpoints por router

### `auth.py` — `/auth`
- `GET /auth/status` — Confirma que o backend está ativo

### `profile.py` — `/profile`
- `GET /profile/me` — Retorna dados pessoais do usuário autenticado
- `PUT /profile/me` — Atualiza nome, cidade, links, tipo de vaga, etc.
- `POST /profile/me/avatar` — Salva URL do avatar após upload no Supabase Storage

### `cv.py` — `/cv`
- `POST /cv/upload` — Recebe PDF (max 5MB), extrai texto via PyMuPDF, salva na tabela `cvs`
- `POST /cv/generate` — Gera CV otimizado com Gemini; aceita `use_profile` e/ou `cv_id`
- `GET /cv/generated` — Lista CVs gerados pelo usuário (com join em `job_postings`)
- `GET /cv/list` — Lista CVs base enviados (PDFs originais)

### `professional_profile.py` — `/pro-profile`
- `GET /pro-profile/snapshot` — Retorna todas as 7 seções do perfil de uma vez
- `POST /pro-profile/wizard/save` — Salva todas as seções em transação única
- `POST /pro-profile/extract` — Extrai perfil de PDF enviado via IA (import de CV)
- CRUD individual para cada seção: `skills`, `experiences`, `projects`, `education`, `certifications`, `languages`, `target_jobs`

### `analysis.py` — `/analysis`
- `POST /analysis/compatibility` — Score de compatibilidade CV vs vaga (0–100 com breakdown)
- `GET /analysis/compatibility/history` — Histórico de análises do usuário
- `DELETE /analysis/compatibility/{id}` — Remove uma análise
- `GET /analysis/suggestions` — Sugestões de melhoria do perfil (cached)
- `POST /analysis/suggestions/refresh` — Regenera sugestões com IA
- `GET /analysis/dashboard-stats` — Totais para o dashboard
- `GET /analysis/dashboard-charts` — Dados para os gráficos
- `GET /analysis/profile-missing-sections` — Seções do perfil ainda vazias

### `applications.py` — `/applications`
- `GET /applications` — Lista todas as candidaturas do usuário
- `POST /applications` — Cria nova candidatura
- `PUT /applications/{id}` — Atualiza dados de uma candidatura
- `PATCH /applications/{id}/move` — Move entre colunas do kanban (status + position)
- `DELETE /applications/{id}` — Remove candidatura

### `models.py` — `/models`
- `GET /models/config` — Retorna modelos configurados e limites

---

## Padrão de autenticação

Todos os endpoints (exceto `/auth/status` e `/`) exigem:
```python
authorization: str = Header(...)
```
O `user_id` é extraído via `get_user_id(authorization)` — função presente em cada router.

---

## Tratamento de erros

| Código | Situação |
|--------|----------|
| `401` | Token ausente, inválido ou expirado |
| `400` | Dados inválidos ou perfil vazio |
| `413` | Arquivo muito grande (>5MB) |
| `422` | PDF sem texto extraível |
| `502` | Erro na API Gemini |
