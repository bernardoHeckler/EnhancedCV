from fastapi import APIRouter, HTTPException, Header, UploadFile, File
from app.models.professional_profile import (
    SkillIn, SkillOut,
    ExperienceIn, ExperienceOut,
    ProjectIn, ProjectOut,
    EducationIn, EducationOut,
    CertificationIn, CertificationOut,
    LanguageIn, LanguageOut,
    TargetJobIn, TargetJobOut,
    FullProfileSnapshot, WizardSaveRequest,
)
from app.database import supabase

router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


def get_user_id(authorization: str) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token não fornecido")
    token = authorization.split(" ")[1]
    try:
        user = supabase.auth.get_user(token)
        return user.user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")


def serialize_row(row: dict) -> dict:
    """Serializa datas e remove None para compatibilidade com Supabase."""
    clean = {}
    for k, v in row.items():
        if v is None:
            clean[k] = None
        elif hasattr(v, 'isoformat'):
            clean[k] = v.isoformat()
        else:
            clean[k] = v
    return clean


def filter_valid(items: list, required_fields: list[str]) -> list:
    """Remove itens onde todos os campos obrigatórios estão vazios."""
    result = []
    for item in items:
        if any(item.get(f) for f in required_fields):
            result.append(item)
    return result


# ── SNAPSHOT COMPLETO ─────────────────────────────────

@router.get("/snapshot", response_model=FullProfileSnapshot)
def get_full_snapshot(authorization: str = Header(...)):
    user_id = get_user_id(authorization)

    def fetch(table):
        return supabase.table(table).select("*").eq("user_id", user_id).order("created_at").execute().data or []

    return {
        "target_jobs":    fetch("target_jobs"),
        "skills":         fetch("skills"),
        "experiences":    fetch("experiences"),
        "projects":       fetch("projects"),
        "education":      fetch("education"),
        "certifications": fetch("certifications"),
        "languages":      fetch("languages"),
    }


# ── WIZARD: SALVAR TUDO DE UMA VEZ ───────────────────

@router.post("/wizard/save")
def wizard_save(body: WizardSaveRequest, authorization: str = Header(...)):
    user_id = get_user_id(authorization)

    tables_data = {
        "target_jobs": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.target_jobs or [])],
            ["title"]
        ),
        "skills": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.skills or [])],
            ["name"]
        ),
        "experiences": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.experiences or [])],
            ["job_title", "company"]
        ),
        "projects": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.projects or [])],
            ["name"]
        ),
        "education": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.education or [])],
            ["institution", "field"]
        ),
        "certifications": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.certifications or [])],
            ["name"]
        ),
        "languages": filter_valid(
            [serialize_row({"user_id": user_id, **i.model_dump()}) for i in (body.languages or [])],
            ["name"]
        ),
    }

    for table, rows in tables_data.items():
        supabase.table(table).delete().eq("user_id", user_id).execute()
        if rows:
            supabase.table(table).insert(rows).execute()

    supabase.table("profiles").update({"profile_complete": True}).eq("id", user_id).execute()

    return {"status": "ok", "message": "Perfil profissional salvo com sucesso!"}


# ── EXTRAIR PERFIL A PARTIR DE PDF ────────────────────
# POST /pro-profile/extract
# Recebe um PDF, extrai texto, chama a IA e retorna o perfil estruturado
# para o frontend pré-preencher o formulário. NÃO salva nada no banco —
# o usuário revisa e confirma antes de salvar.

@router.post("/extract")
async def extract_profile_from_pdf(
    file: UploadFile = File(...),
    authorization: str = Header(...),
):
    """
    Extrai dados estruturados de um PDF de currículo usando IA.
    Retorna o mesmo formato do WizardSaveRequest para pré-preencher o perfil.
    Não persiste nada — o usuário revisa e salva manualmente.
    """
    get_user_id(authorization)  # valida autenticação

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Apenas arquivos PDF são aceitos.")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Arquivo muito grande. Máximo: 5MB.")

    # Extrai texto do PDF
    try:
        from app.services.pdf_parser import extract_text_from_pdf
        cv_text = extract_text_from_pdf(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    if len(cv_text.strip()) < 100:
        raise HTTPException(
            status_code=422,
            detail="PDF com muito pouco texto. Verifique se o arquivo não está em branco ou é uma imagem escaneada."
        )

    # Chama a IA para extrair os dados estruturados
    try:
        from app.services.ai_service import extract_profile_from_cv
        extracted = extract_profile_from_cv(cv_text)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erro ao processar CV com IA: {str(e)}")

    return extracted


# ── TARGET JOBS ───────────────────────────────────────
@router.get("/target-jobs", response_model=list[TargetJobOut])
def list_target_jobs(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("target_jobs").select("*").eq("user_id", user_id).execute().data or []

@router.post("/target-jobs", response_model=TargetJobOut)
def add_target_job(body: TargetJobIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("target_jobs").insert({"user_id": user_id, **body.model_dump()}).execute()
    return result.data[0]

@router.delete("/target-jobs/{item_id}")
def delete_target_job(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("target_jobs").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── SKILLS ────────────────────────────────────────────
@router.get("/skills", response_model=list[SkillOut])
def list_skills(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("skills").select("*").eq("user_id", user_id).execute().data or []

@router.post("/skills", response_model=SkillOut)
def add_skill(body: SkillIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("skills").insert({"user_id": user_id, **body.model_dump()}).execute()
    return result.data[0]

@router.delete("/skills/{item_id}")
def delete_skill(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("skills").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── EXPERIENCES ───────────────────────────────────────
@router.get("/experiences", response_model=list[ExperienceOut])
def list_experiences(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("experiences").select("*").eq("user_id", user_id).order("start_date", desc=True).execute().data or []

@router.post("/experiences", response_model=ExperienceOut)
def add_experience(body: ExperienceIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("experiences").insert(serialize_row({"user_id": user_id, **body.model_dump()})).execute()
    return result.data[0]

@router.put("/experiences/{item_id}", response_model=ExperienceOut)
def update_experience(item_id: str, body: ExperienceIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("experiences").update(serialize_row(body.model_dump())).eq("id", item_id).eq("user_id", user_id).execute()
    return result.data[0]

@router.delete("/experiences/{item_id}")
def delete_experience(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("experiences").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── PROJECTS ──────────────────────────────────────────
@router.get("/projects", response_model=list[ProjectOut])
def list_projects(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("projects").select("*").eq("user_id", user_id).execute().data or []

@router.post("/projects", response_model=ProjectOut)
def add_project(body: ProjectIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("projects").insert(serialize_row({"user_id": user_id, **body.model_dump()})).execute()
    return result.data[0]

@router.delete("/projects/{item_id}")
def delete_project(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("projects").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── EDUCATION ─────────────────────────────────────────
@router.get("/education", response_model=list[EducationOut])
def list_education(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("education").select("*").eq("user_id", user_id).execute().data or []

@router.post("/education", response_model=EducationOut)
def add_education(body: EducationIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("education").insert(serialize_row({"user_id": user_id, **body.model_dump()})).execute()
    return result.data[0]

@router.delete("/education/{item_id}")
def delete_education(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("education").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── CERTIFICATIONS ────────────────────────────────────
@router.get("/certifications", response_model=list[CertificationOut])
def list_certifications(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("certifications").select("*").eq("user_id", user_id).execute().data or []

@router.post("/certifications", response_model=CertificationOut)
def add_certification(body: CertificationIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("certifications").insert({"user_id": user_id, **body.model_dump()}).execute()
    return result.data[0]

@router.delete("/certifications/{item_id}")
def delete_certification(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("certifications").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}


# ── LANGUAGES ─────────────────────────────────────────
@router.get("/languages", response_model=list[LanguageOut])
def list_languages(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    return supabase.table("languages").select("*").eq("user_id", user_id).execute().data or []

@router.post("/languages", response_model=LanguageOut)
def add_language(body: LanguageIn, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("languages").insert({"user_id": user_id, **body.model_dump()}).execute()
    return result.data[0]

@router.delete("/languages/{item_id}")
def delete_language(item_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("languages").delete().eq("id", item_id).eq("user_id", user_id).execute()
    return {"status": "deleted"}
