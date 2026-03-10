from fastapi import APIRouter, HTTPException, Header, UploadFile, File
from app.models.cv import GenerateCVRequest, GeneratedCVResponse, CVUploadResponse
from app.services.pdf_parser import extract_text_from_pdf
from app.services.ai_service import generate_cv
from app.services.cache_service import get_cached, set_cache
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


def fetch_snapshot(user_id: str) -> dict:
    def fetch(table):
        result = supabase.table(table).select("*").eq("user_id", user_id).execute()
        return (result.data or []) if result else []
    return {
        "target_jobs":    fetch("target_jobs"),
        "skills":         fetch("skills"),
        "experiences":    fetch("experiences"),
        "projects":       fetch("projects"),
        "education":      fetch("education"),
        "certifications": fetch("certifications"),
        "languages":      fetch("languages"),
    }


def snapshot_has_data(snapshot: dict) -> bool:
    return any(len(v) > 0 for v in snapshot.values())


@router.post("/upload", response_model=CVUploadResponse)
async def upload_cv(
    file: UploadFile = File(...),
    authorization: str = Header(...),
):
    user_id = get_user_id(authorization)

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Apenas arquivos PDF são aceitos.")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Arquivo muito grande. Máximo: 5MB.")

    try:
        raw_text = extract_text_from_pdf(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    storage_path = f"{user_id}/{file.filename}"
    try:
        supabase.storage.from_("cvs").upload(
            path=storage_path,
            file=file_bytes,
            file_options={"content-type": "application/pdf", "upsert": "true"},
        )
    except Exception as e:
        print(f"Aviso: falha ao salvar no Storage: {e}")
        storage_path = ""

    result = supabase.table("cvs").insert({
        "user_id":      user_id,
        "file_name":    file.filename,
        "storage_path": storage_path,
        "raw_text":     raw_text,
    }).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Erro ao salvar CV no banco.")

    return result.data[0]


@router.get("/list")
def list_cvs(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("cvs") \
        .select("id, file_name, created_at") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data or []


@router.get("/generated")
def list_generated_cvs(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("generated_cvs") \
        .select("id, content_md, ai_model, version, created_at, from_cache, job_postings(title, company, platform)") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data or []


@router.post("/generate", response_model=GeneratedCVResponse)
def generate(
    body: GenerateCVRequest,
    authorization: str = Header(...),
):
    """
    Gera CV otimizado com cache de 24h.
    Cache hit → retorna instantaneamente sem chamar a IA.
    Cache miss → chama IA, salva no cache, persiste resultado.
    """
    user_id = get_user_id(authorization)

    profile_result = supabase.table("profiles") \
        .select("*").eq("id", user_id).maybe_single().execute()
    profile = (profile_result.data or {}) if profile_result else {}

    cv_text  = ""
    snapshot = None
    cv_id    = body.cv_id
    platform = body.platform or ""

    # ── Fonte 1: PDF ──────────────────────────────────────────────
    if cv_id:
        cv_result = supabase.table("cvs") \
            .select("*").eq("id", cv_id).eq("user_id", user_id).maybe_single().execute()
        if not cv_result or not cv_result.data:
            raise HTTPException(status_code=404, detail="CV não encontrado.")
        cv_text = cv_result.data.get("raw_text", "")
        if not cv_text:
            raise HTTPException(status_code=422, detail="CV sem texto extraído. Faça upload novamente.")

    # ── Fonte 2: Perfil cadastrado ────────────────────────────────
    if body.use_profile:
        snap = fetch_snapshot(user_id)
        if snapshot_has_data(snap):
            snapshot = snap

    if not cv_text and not snapshot:
        raise HTTPException(
            status_code=400,
            detail="Nenhuma fonte de dados encontrada. "
                   "Envie um PDF ou preencha o Perfil Profissional antes de gerar."
        )

    # ── Cache lookup ──────────────────────────────────────────────
    cached     = get_cached(body.job_description, cv_text, snapshot, platform)
    from_cache = False

    if cached:
        content_md = cached["cv_text"]
        ai_model   = cached["model_used"]
        from_cache = True
        print(f"[CV] Cache hit para user={user_id}")
    else:
        # ── Chama a IA ────────────────────────────────────────────
        try:
            ai_result  = generate_cv(
                profile=profile,
                job_description=body.job_description,
                platform=platform,
                cv_text=cv_text,
                snapshot=snapshot,
            )
            content_md = ai_result["cv_text"]
            ai_model   = ai_result.get("model_used", "gemini-2.5-flash")
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Erro na IA: {str(e)}")

        set_cache(
            user_id=user_id,
            job_description=body.job_description,
            cv_text=cv_text,
            snapshot=snapshot,
            platform=platform,
            content_md=content_md,
            model_used=ai_model,
        )

    # ── Salva a vaga ──────────────────────────────────────────────
    job_result = supabase.table("job_postings").insert({
        "user_id":     user_id,
        "title":       body.job_title,
        "company":     body.company,
        "platform":    platform,
        "description": body.job_description,
    }).execute()
    job_id = job_result.data[0]["id"] if job_result and job_result.data else None

    # ── Versão ────────────────────────────────────────────────────
    version_result = supabase.table("generated_cvs") \
        .select("version") \
        .eq("user_id", user_id) \
        .eq("job_id", job_id) \
        .order("version", desc=True).limit(1).execute()
    next_version = 1
    if version_result and version_result.data:
        next_version = version_result.data[0]["version"] + 1

    # ── Persiste o CV gerado ──────────────────────────────────────
    gen_result = supabase.table("generated_cvs").insert({
        "user_id":    user_id,
        "cv_id":      cv_id,
        "job_id":     job_id,
        "content_md": content_md,
        "ai_model":   ai_model,
        "version":    next_version,
        "from_cache": from_cache,
    }).execute()

    if not gen_result or not gen_result.data:
        raise HTTPException(status_code=500, detail="Erro ao salvar CV gerado.")

    row = gen_result.data[0]
    return {**row, "job_title": body.job_title, "company": body.company}


# ── ROTA LEGADA ───────────────────────────────────────────────────
@router.post("/{cv_id}/generate", response_model=GeneratedCVResponse)
def generate_legacy(
    cv_id: str,
    body: GenerateCVRequest,
    authorization: str = Header(...),
):
    body.cv_id = cv_id
    body.use_profile = False
    return generate(body, authorization)
