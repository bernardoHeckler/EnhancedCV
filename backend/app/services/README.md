# Services — Lógica de Negócio

Camada responsável pelas integrações externas e lógica de negócio isolada dos routers.

---

## Arquivos

### `ai_service.py` — Integração com Google Gemini

Funções principais:

| Função | Modelo usado | Max tokens | Descrição |
|--------|-------------|-----------|-----------|
| `generate_cv()` | `gemini-2.5-flash` | 8192 | Gera CV completo em Markdown otimizado para a vaga |
| `analyze_compatibility()` | `gemini-2.5-flash` | 3500 | Retorna score 0–100 + breakdown por 4 dimensões |
| `suggest_profile_improvements()` | `gemini-2.5-flash-lite` | 3000 | Aponta gaps e melhorias no perfil |
| `extract_profile_from_cv()` | `gemini-2.5-flash-lite` | 4096 | Extrai dados estruturados de um PDF de currículo |

**Breakdown da análise de compatibilidade:**
- Skills técnicas (peso 35%)
- Experiência (peso 30%)
- Nível/Senioridade (peso 15%)
- Keywords ATS (peso 20%)

**Helpers internos:**
- `format_snapshot()` — Formata as 7 seções do perfil em texto estruturado para o prompt
- `build_prompt()` — Constrói o prompt completo para geração de CV
- `_clean_json()` / `_try_fix_truncated_json()` — Proteção contra JSON truncado pela IA

---

### `model_router.py` — Roteamento inteligente de modelos

Gerencia qual modelo Gemini usar por tipo de tarefa e faz fallback automático.

```python
class TaskType(Enum):
    CV_GENERATION   # gemini-2.5-flash (raciocínio)
    COMPATIBILITY   # gemini-2.5-flash (análise)
    PROFILE_SUGGEST # gemini-2.5-flash-lite (mais rápido)
```

Fluxo:
1. Tenta o modelo primário para o `TaskType`
2. Se `ResourceExhausted` (quota esgotada) → tenta o fallback
3. Retorna `ModelResult(text, model_used, used_fallback)`

---

### `cache_service.py` — Cache de respostas da IA

Evita chamadas repetidas para a IA quando o mesmo input é enviado.

```python
async def get_cached(cache_key: str) -> dict | None
async def set_cache(cache_key: str, data: dict, task_type: str, ttl_hours: int = 24)
```

- Chave: SHA-256 de `(job_description + cv_text + snapshot + platform)`
- TTL: 24 horas
- Armazenamento: tabela `ai_cache` no Supabase
- `hit_count` é incrementado a cada cache hit

---

### `pdf_parser.py` — Extração de texto de PDF

```python
def extract_text_from_pdf(file_bytes: bytes) -> str
```

Usa **PyMuPDF** (`fitz`) para extrair texto de PDFs enviados pelo usuário. Lida com PDFs digitais nativos — não faz OCR de imagens escaneadas.

---

### `knowledge_loader.py` — Injeção de contexto nos prompts

```python
def load_platform_knowledge(platform: str) -> str
```

Carrega o arquivo `knowledge/gupy.pdf` e injeta seu conteúdo nos prompts de geração de CV quando a plataforma é **Gupy**, fornecendo contexto sobre as particularidades da plataforma para a IA.

---

## Diagrama de dependências

```
routers/cv.py
    └── services/ai_service.py
    └── services/cache_service.py
    └── services/pdf_parser.py
    
services/ai_service.py
    └── services/model_router.py
    └── services/knowledge_loader.py
```
