import json
import re
import logging
import google.generativeai as genai
from app.config import settings
from app.services.knowledge_loader import load_platform_knowledge
from app.services.model_router import call_with_routing, TaskType

genai.configure(api_key=settings.gemini_api_key)


# HELPERS
def _clean_json(text: str) -> str:
    """Remove blocos de código markdown antes de fazer o parse JSON."""
    text = text.strip()
    text = re.sub(r'^```json\s*', '', text)
    text = re.sub(r'^```\s*', '', text)
    text = re.sub(r'\s*```$', '', text)
    return text.strip()

def _try_fix_truncated_json(raw: str) -> str:
    """
    Tenta fechar um JSON truncado contando chaves e colchetes abertos.
    Útil quando o modelo para no meio da resposta por limite de tokens.
    """
    raw = raw.rstrip().rstrip(",")

    # Fecha strings abertas (heurística simples)
    if raw.count('"') % 2 != 0:
        raw += '"'

    open_brackets = raw.count("[") - raw.count("]")
    open_braces   = raw.count("{") - raw.count("}")

    raw += "]" * max(0, open_brackets)
    raw += "}" * max(0, open_braces)

    return raw


def format_snapshot(snapshot: dict) -> str:
    """Converte o snapshot do perfil profissional em texto estruturado para o prompt."""
    lines = []

    if snapshot.get("target_jobs"):
        lines.append("VAGAS DESEJADAS:")
        for t in snapshot["target_jobs"]:
            seniority = f" ({t['seniority']})" if t.get("seniority") else ""
            lines.append(f"  • {t['title']}{seniority}")
        lines.append("")

    if snapshot.get("skills"):
        lines.append("COMPETÊNCIAS TÉCNICAS:")
        categories: dict = {}
        for s in snapshot["skills"]:
            cat = s.get("category") or "Outras"
            categories.setdefault(cat, [])
            entry = s["name"]
            if s.get("level"):
                entry += f" ({s['level']})"
            categories[cat].append(entry)
        for cat, items in categories.items():
            lines.append(f"  {cat}: {', '.join(items)}")
        lines.append("")

    if snapshot.get("experiences"):
        lines.append("EXPERIÊNCIAS PROFISSIONAIS:")
        for e in snapshot["experiences"]:
            end = "Atual" if e.get("is_current") else (e.get("end_date") or "")
            period = f"{e.get('start_date', '')} → {end}".strip(" →")
            location = f" | {e['location']}" if e.get("location") else ""
            lines.append(f"  [{period}] {e['job_title']} — {e['company']}{location}")
            if e.get("description"):
                lines.append(f"    Descrição: {e['description']}")
            if e.get("achievements"):
                for a in e["achievements"]:
                    lines.append(f"    • {a}")
            if e.get("technologies"):
                lines.append(f"    Tecnologias: {', '.join(e['technologies'])}")
            lines.append("")

    if snapshot.get("projects"):
        lines.append("PROJETOS:")
        for p in snapshot["projects"]:
            ongoing = " (Em andamento)" if p.get("is_ongoing") else ""
            lines.append(f"  {p['name']}{ongoing}")
            if p.get("description"):
                lines.append(f"    {p['description']}")
            if p.get("technologies"):
                lines.append(f"    Tecnologias: {', '.join(p['technologies'])}")
            if p.get("url"):
                lines.append(f"    Link: {p['url']}")
            if p.get("repo_url"):
                lines.append(f"    Repositório: {p['repo_url']}")
            lines.append("")

    if snapshot.get("education"):
        lines.append("EDUCAÇÃO:")
        for e in snapshot["education"]:
            ongoing = " (Em andamento)" if e.get("is_ongoing") else ""
            degree = f"{e['degree']} em " if e.get("degree") else ""
            period = f" | {e.get('start_date', '')} → {e.get('end_date') or 'atual'}" if e.get("start_date") else ""
            lines.append(f"  {degree}{e['field']} — {e['institution']}{period}{ongoing}")
            if e.get("description"):
                lines.append(f"    {e['description']}")
        lines.append("")

    if snapshot.get("certifications"):
        lines.append("CERTIFICAÇÕES:")
        for c in snapshot["certifications"]:
            issuer = f" — {c['issuer']}" if c.get("issuer") else ""
            year = f" ({c['issued_year']})" if c.get("issued_year") else ""
            lines.append(f"  • {c['name']}{issuer}{year}")
            if c.get("description"):
                lines.append(f"    {c['description']}")
            if c.get("url"):
                lines.append(f"    Credencial: {c['url']}")
        lines.append("")

    if snapshot.get("languages"):
        lines.append("IDIOMAS:")
        for l in snapshot["languages"]:
            lines.append(f"  • {l['name']}: {l['level']}")
        lines.append("")

    return "\n".join(lines)


# 1. GERAÇÃO DE CV

def build_prompt(
    profile: dict,
    job_description: str,
    platform: str = "",
    cv_text: str = "",
    snapshot: dict = None,
) -> str:
    links = []
    for field, label in [
        ("linkedin_url", "LinkedIn"), ("github_url", "GitHub"),
        ("portfolio_url", "Portfólio"), ("blog_url", "Blog"),
        ("instagram_url", "Instagram"),
    ]:
        if profile.get(field):
            links.append(f"{label}: {profile[field]}")
    if profile.get("other_links"):
        for lnk in profile["other_links"]:
            if lnk.get("label") and lnk.get("url"):
                links.append(f"{lnk['label']}: {lnk['url']}")
    links_block = "\n".join(links) if links else "Nenhum link fornecido"

    job_types = ", ".join(profile.get("job_type") or []) or "Não informado"
    location  = ", ".join(filter(None, [
        profile.get("city"), profile.get("state"), profile.get("country") or "Brasil"
    ]))

    if snapshot and cv_text:
        source_section = f"""════════════════════════════════════════
PERFIL PROFISSIONAL CADASTRADO NO SISTEMA
════════════════════════════════════════
{format_snapshot(snapshot)}

════════════════════════════════════════
CURRÍCULO ORIGINAL (PDF ENVIADO)
════════════════════════════════════════
{cv_text}

⚠️ Use AMBAS as fontes acima de forma complementar. Priorize o perfil cadastrado
para dados estruturados (skills, conquistas, datas). Use o PDF para capturar
detalhes adicionais que não estejam no perfil."""

    elif snapshot:
        source_section = f"""════════════════════════════════════════
PERFIL PROFISSIONAL CADASTRADO NO SISTEMA
════════════════════════════════════════
{format_snapshot(snapshot)}

⚠️ Gere o currículo completo EXCLUSIVAMENTE com os dados acima.
Não invente nenhuma informação que não esteja presente."""

    else:
        source_section = f"""════════════════════════════════════════
CURRÍCULO ORIGINAL (PDF ENVIADO)
════════════════════════════════════════
{cv_text}"""

    platform_knowledge = load_platform_knowledge(platform)
    platform_block = ""
    if platform_knowledge:
        platform_block = f"""
════════════════════════════════════════
GUIA ESTRATÉGICO — PLATAFORMA {platform.upper()}
════════════════════════════════════════
{platform_knowledge}
════════════════════════════════════════
"""

    return f"""Você é um especialista sênior em recrutamento e seleção no mercado brasileiro de tecnologia, com mais de 15 anos de experiência ajudando candidatos a conseguirem entrevistas.

Sua missão: reescrever o currículo para que seja PERFEITO para a vaga — aumentando as chances do candidato ser chamado para entrevista.
{platform_block}
════════════════════════════════════════
DADOS PESSOAIS DO CANDIDATO
════════════════════════════════════════
Nome: {profile.get("full_name", "Não informado")}
Localização: {location}
Telefone: {profile.get("phone") or "Não informado"}
Tipo de vaga buscada: {job_types}

LINKS PROFISSIONAIS:
{links_block}

{source_section}

════════════════════════════════════════
DESCRIÇÃO COMPLETA DA VAGA
════════════════════════════════════════
{job_description}

════════════════════════════════════════
INSTRUÇÕES
════════════════════════════════════════

REGRAS ABSOLUTAS:
- Use APENAS informações verdadeiras das fontes acima — NUNCA invente nada
- NUNCA corte o currículo pela metade — entregue o documento COMPLETO
- Use os dados pessoais acima como única fonte de contato
- LINKS: sempre escreva a URL COMPLETA (ex: https://linkedin.com/in/usuario) — NUNCA escreva só "LinkedIn" ou "Porfólio" ou "GitHub" como texto de link sem URL. O formato correto no Markdown é [https://linkedin.com/in/usuario](https://linkedin.com/in/usuario)

OTIMIZAÇÕES OBRIGATÓRIAS:
1. Adapte o título ao cargo exato da vaga
2. Escreva resumo de 4-6 linhas conectando o perfil à vaga com palavras-chave
3. Reordene skills colocando PRIMEIRO as que a vaga exige
4. Em cada experiência: use verbos de ação e métricas quando possível
5. Garanta que as palavras-chave técnicas da vaga aparecem naturalmente (ATS)
6. Destaque projetos com tecnologias que coincidam com a vaga

════════════════════════════════════════
FORMATO DE SAÍDA (Markdown completo)
════════════════════════════════════════
Retorne APENAS o currículo. Sem comentários, sem explicações.

# [Nome Completo]
**[Título alinhado à vaga]**
📍 [Localização] | 📞 [Telefone] | ✉ [Email se disponível] | [URL completa do LinkedIn] | [URL completa do GitHub] | [URL completa do Portfólio]

---
## Resumo Profissional
[4-6 linhas]

---
## Habilidades Técnicas
**[Categoria]:** item1, item2, item3

---
## Experiência Profissional
### [Cargo] | [Empresa] | [Período]
- [Conquista com verbo de ação]

---
## Formação Acadêmica
### [Curso] | [Instituição] | [Período]

---
## Projetos Relevantes
### [Nome]
[Descrição] | **Tecnologias:** [lista]

---
## Certificações
- [Nome] — [Emissor] ([Ano])

---
## Idiomas
- [Idioma]: [Nível]
"""


def generate_cv(profile, job_description, platform="", cv_text="", snapshot=None) -> dict:
    prompt = build_prompt(profile, job_description, platform, cv_text, snapshot)

    result = call_with_routing(
        TaskType.CV_GENERATION, prompt,
        max_tokens=8192, temperature=0.3,
    )

    text = result.text.strip()
    if text.startswith("```markdown"):
        text = text[len("```markdown"):].strip()
    if text.startswith("```"):
        text = text[3:].strip()
    if text.endswith("```"):
        text = text[:-3].strip()
    if not text:
        raise ValueError("A IA não retornou conteúdo. Tente novamente.")

    return {
        "cv_text":       text,
        "model_used":    result.model_used,
        "used_fallback": result.used_fallback,
    }


# 2. ANÁLISE DE COMPATIBILIDADE

def analyze_compatibility(
    profile: dict,
    job_description: str,
    snapshot: dict = None,
    cv_text: str = "",
) -> dict:
    candidate_block = ""
    if snapshot:
        candidate_block = format_snapshot(snapshot)
    if cv_text:
        candidate_block += f"\n\nCURRÍCULO (PDF):\n{cv_text[:3000]}"
    if not candidate_block:
        candidate_block = "Nenhum dado de perfil disponível."

    prompt = f"""Você é um recrutador sênior especialista no mercado brasileiro de tecnologia.

Analise a compatibilidade entre o candidato e a vaga abaixo com DETALHAMENTO por dimensão.

════════════════════════════════════════
PERFIL DO CANDIDATO
════════════════════════════════════════
{candidate_block}

════════════════════════════════════════
DESCRIÇÃO DA VAGA
════════════════════════════════════════
{job_description[:3000]}

════════════════════════════════════════
INSTRUÇÕES
════════════════════════════════════════
Retorne SOMENTE um JSON válido, sem markdown, sem comentários:

{{
  "score": <inteiro 0-100 — média ponderada do breakdown abaixo>,
  "nivel": "<Baixo | Médio | Alto | Excelente>",
  "resumo": "<1 frase resumindo o match>",
  "breakdown": {{
    "skills_tecnicas": {{
      "score": <inteiro 0-100>,
      "label": "Skills técnicas",
      "descricao": "<1 frase: quais skills coincidem e quais faltam>",
      "peso": 35
    }},
    "experiencia": {{
      "score": <inteiro 0-100>,
      "label": "Experiência",
      "descricao": "<1 frase: relevância e quantidade de experiência vs o que a vaga pede>",
      "peso": 30
    }},
    "senioridade": {{
      "score": <inteiro 0-100>,
      "label": "Nível/Senioridade",
      "descricao": "<1 frase: alinhamento entre o nível do candidato e o exigido>",
      "peso": 15
    }},
    "keywords_ats": {{
      "score": <inteiro 0-100>,
      "label": "Keywords ATS",
      "descricao": "<1 frase: cobertura das palavras-chave do anúncio>",
      "peso": 20
    }}
  }},
  "pontos_fortes": ["<ponto 1>", "<ponto 2>", "<ponto 3>"],
  "lacunas": ["<lacuna 1>", "<lacuna 2>", "<lacuna 3>"],
  "recomendacoes": ["<ação concreta 1>", "<ação concreta 2>", "<ação concreta 3>"],
  "palavras_chave_presentes": ["<kw1>", "<kw2>", "<kw3>"],
  "palavras_chave_ausentes": ["<kw1>", "<kw2>", "<kw3>"]
}}

Critérios de score geral (média ponderada pelos pesos):
- 0-40:   Baixo     — perfil muito diferente da vaga
- 41-65:  Médio     — base relevante mas faltam requisitos importantes
- 66-85:  Alto      — boa compatibilidade, pequenos gaps
- 86-100: Excelente — perfil ideal para a vaga

Critérios por dimensão:
- skills_tecnicas (peso 35%): % das skills técnicas exigidas que o candidato possui
- experiencia (peso 30%): relevância + quantidade de anos/projetos vs o exigido
- senioridade (peso 15%): 100 se o nível bate exato, penalize ±1 nível = 60, ±2 = 20
- keywords_ats (peso 20%): % das palavras-chave do anúncio presentes no perfil
"""

    result = call_with_routing(TaskType.COMPATIBILITY, prompt, max_tokens=3500, temperature=0.2)

    raw = _clean_json(result.text)
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        fixed = _try_fix_truncated_json(raw)
        try:
            data = json.loads(fixed)
        except json.JSONDecodeError:
            raise ValueError(f"IA retornou JSON inválido: {raw[:200]}")

    # Garante que o breakdown existe mesmo em análises com JSON parcial
    if "breakdown" not in data or not isinstance(data["breakdown"], dict):
        data["breakdown"] = {}

    # Garante arrays (proteção contra campos ausentes)
    for field in ("pontos_fortes", "lacunas", "recomendacoes",
                  "palavras_chave_presentes", "palavras_chave_ausentes"):
        if field not in data or not isinstance(data[field], list):
            data[field] = []

    data["model_used"]    = result.model_used
    data["used_fallback"] = result.used_fallback
    return data


# 3. SUGESTÕES DE MELHORIA DO PERFIL

def suggest_profile_improvements(
    snapshot: dict,
    recent_jobs: list[str],
) -> dict:
    profile_text = format_snapshot(snapshot)
    jobs_text = "\n---\n".join(recent_jobs[:5])

    prompt = f"""Você é um coach de carreira especialista no mercado brasileiro de tecnologia.

Analise o perfil profissional abaixo e compare com as vagas que o candidato está aplicando.
Identifique gaps e sugira melhorias concretas e acionáveis no perfil cadastrado.

════════════════════════════════════════
PERFIL ATUAL DO CANDIDATO
════════════════════════════════════════
{profile_text}

════════════════════════════════════════
VAGAS RECENTES QUE APLICOU
════════════════════════════════════════
{jobs_text[:4000]}

════════════════════════════════════════
INSTRUÇÕES
════════════════════════════════════════
Retorne SOMENTE um JSON válido, sem markdown, sem comentários:

{{
  "resumo_geral": "<2 frases sobre o estado geral do perfil>",
  "score_completude": <0 a 100 — quão completo está o perfil>,
  "urgente": ["<melhoria crítica 1>", "<melhoria crítica 2>"],
  "por_secao": {{
    "skills": {{
      "status": "<ok | atenção | crítico>",
      "sugestoes": ["<sugestão específica>"]
    }},
    "experiencias": {{
      "status": "<ok | atenção | crítico>",
      "sugestoes": ["<sugestão específica>"]
    }},
    "projetos": {{
      "status": "<ok | atenção | crítico>",
      "sugestoes": ["<sugestão específica>"]
    }},
    "educacao": {{
      "status": "<ok | atenção | crítico>",
      "sugestoes": ["<sugestão específica>"]
    }},
    "certificacoes": {{
      "status": "<ok | atenção | crítico>",
      "sugestoes": ["<sugestão específica>"]
    }}
  }},
  "tecnologias_para_adicionar": ["<tech 1>", "<tech 2>", "<tech 3>"],
  "proximos_passos": ["<ação 1>", "<ação 2>", "<ação 3>"]
}}
"""

    result = call_with_routing(
        TaskType.PROFILE_SUGGEST, prompt,
        max_tokens=3000,
        temperature=0.2,
    )

    raw = _clean_json(result.text)
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        fixed = _try_fix_truncated_json(raw)
        try:
            data = json.loads(fixed)
        except json.JSONDecodeError:
            raise ValueError(f"IA retornou JSON inválido mesmo após correção: {raw[:300]}")

    data["model_used"]    = result.model_used
    data["used_fallback"] = result.used_fallback
    return data


# 4. EXTRAÇÃO DE PERFIL A PARTIR DE CV (PDF)

def extract_profile_from_cv(cv_text: str) -> dict:
    """
    Lê o texto extraído de um PDF de currículo e retorna um JSON
    estruturado no mesmo formato do WizardSaveRequest — pronto para
    pré-preencher o perfil profissional sem nenhuma transformação extra.

    Campos de data: sempre "YYYY-MM" ou "" (vazio se não encontrado).
    """

    prompt = f"""Você é um sistema de extração de dados de currículos. Leia o currículo abaixo e extraia TODAS as informações estruturadas.

════════════════════════════════════════
CURRÍCULO
════════════════════════════════════════
{cv_text[:8000]}

════════════════════════════════════════
INSTRUÇÕES
════════════════════════════════════════
Retorne SOMENTE um JSON válido, sem markdown, sem comentários.
Use aspas duplas. Não use trailing commas.
Datas DEVEM estar no formato "YYYY-MM" (ex: "2023-03") ou "" se não encontrada.
Para campos desconhecidos, use "" (string vazia) ou [] (lista vazia).

{{
  "target_jobs": [
    {{"title": "<cargo principal encontrado no CV>", "seniority": "<Estágio|Júnior|Pleno|Sênior|Especialista|Líder/Gerente>"}}
  ],
  "skills": [
    {{"category": "<Linguagens|Frameworks|Banco de Dados|Cloud|DevOps|Ferramentas|Soft Skills|Outros>", "name": "<nome da skill>", "level": "<Básico|Intermediário|Avançado|Expert|>"}}
  ],
  "experiences": [
    {{
      "job_title": "<cargo>",
      "company": "<empresa>",
      "location": "<cidade, estado ou Remoto>",
      "start_date": "<YYYY-MM ou ''>",
      "end_date": "<YYYY-MM ou ''>",
      "is_current": <true|false>,
      "description": "<descrição das responsabilidades>",
      "achievements": ["<conquista 1>", "<conquista 2>"],
      "technologies": ["<tech1>", "<tech2>"]
    }}
  ],
  "projects": [
    {{
      "name": "<nome>",
      "description": "<descrição>",
      "url": "<url ou ''>",
      "repo_url": "<url do repo ou ''>",
      "technologies": ["<tech1>"],
      "start_date": "<YYYY-MM ou ''>",
      "end_date": "<YYYY-MM ou ''>",
      "is_ongoing": <true|false>
    }}
  ],
  "education": [
    {{
      "institution": "<instituição>",
      "degree": "<Ensino Médio|Técnico|Tecnólogo|Bacharel|Licenciatura|Pós-graduação|MBA|Mestrado|Doutorado|Bootcamp|Curso livre>",
      "field": "<curso ou área>",
      "start_date": "<YYYY-MM ou ''>",
      "end_date": "<YYYY-MM ou ''>",
      "is_ongoing": <true|false>,
      "description": "<descrição opcional>"
    }}
  ],
  "certifications": [
    {{
      "name": "<nome>",
      "issuer": "<emissor>",
      "description": "<descrição ou ''>",
      "issued_year": "<YYYY ou ''>",
      "expiry_year": "<YYYY ou ''>",
      "url": "<url ou ''>"
    }}
  ],
  "languages": [
    {{"name": "<idioma>", "level": "<A1 – Iniciante|A2 – Básico|B1 – Intermediário|B2 – Intermediário avançado|C1 – Avançado|C2 – Proficiente|Nativo>"}}
  ]
}}

IMPORTANTE:
- Extraia TODAS as experiências, projetos, formações e skills que encontrar
- Para skills: categorize adequadamente (Python → Linguagens, React → Frameworks, etc.)
- Para nível de skill: infira pelo contexto (anos de uso, projetos) se não explícito — use Intermediário como padrão
- Para seniority: infira pelo cargo e anos de experiência
- Não invente dados que não estejam no currículo
"""

    result = call_with_routing(
        TaskType.COMPATIBILITY,   # usa flash-lite — tarefa de extração estruturada
        prompt,
        max_tokens=4096,
        temperature=0.1,          # temperatura baixa = mais determinístico
    )

    raw = _clean_json(result.text)
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        fixed = _try_fix_truncated_json(raw)
        try:
            data = json.loads(fixed)
        except json.JSONDecodeError:
            raise ValueError(f"IA retornou JSON inválido na extração: {raw[:300]}")

    # Garante que todos os arrays existem (nunca retorna campo ausente)
    defaults = {
        "target_jobs":    [],
        "skills":         [],
        "experiences":    [],
        "projects":       [],
        "education":      [],
        "certifications": [],
        "languages":      [],
    }
    for key, default in defaults.items():
        if key not in data or not isinstance(data[key], list):
            data[key] = default

    data["model_used"] = result.model_used
    return data
