# Models — Schemas Pydantic

Schemas de validação para request/response dos endpoints FastAPI. Todos herdam de `BaseModel` do Pydantic v2.

---

## `cv.py`

| Schema | Tipo | Usado em |
|--------|------|---------|
| `GenerateCVRequest` | Request | `POST /cv/generate` |
| `GeneratedCVResponse` | Response | `POST /cv/generate` |
| `CVUploadResponse` | Response | `POST /cv/upload` |

**`GenerateCVRequest` — campos:**
```python
job_description: str        # obrigatório
job_title: str | None
company: str | None
platform: str | None        # "Gupy", "LinkedIn", etc.
use_profile: bool = True    # usar perfil profissional cadastrado
cv_id: str | None           # ID do CV base enviado (PDF)
```

---

## `profile.py`

| Schema | Tipo | Usado em |
|--------|------|---------|
| `ProfileUpdateRequest` | Request | `PUT /profile/me` |
| `ProfileResponse` | Response | `GET /profile/me` |

**Campos principais:**
```python
full_name: str | None
phone: str | None
city: str | None
state: str | None
country: str | None
job_type: list[str] | None  # ["CLT", "Remoto", ...]
linkedin_url: str | None
github_url: str | None
portfolio_url: str | None
blog_url: str | None
other_links: list[OtherLink] | None
avatar_url: str | None
```

---

## `professional_profile.py`

Schemas para as 7 seções do perfil profissional:

| Schema | Seção |
|--------|-------|
| `SkillItem` | Habilidade técnica com categoria e nível |
| `ExperienceItem` | Experiência profissional com período e conquistas |
| `ProjectItem` | Projeto com tecnologias e links |
| `EducationItem` | Formação acadêmica |
| `CertificationItem` | Certificação com emissor e ano |
| `LanguageItem` | Idioma com nível |
| `TargetJobItem` | Cargo desejado com senioridade |
| `WizardSaveRequest` | Todas as 7 seções juntas (usado no save completo) |

---

## Convenção de datas

Datas de período são sempre `str` no formato `"YYYY-MM"` ou `""` se não preenchida. Isso evita problemas de serialização com `date` do Python em campos opcionais.
