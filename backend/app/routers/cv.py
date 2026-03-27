from fastapi import APIRouter, HTTPException, Header, UploadFile, File
from app.models.cv import GenerateCVRequest
from app.services.pdf_parser import extract_text_from_pdf
from app.services.ai_service import generate_cv
from app.services.cache_service import get_cached, set_cache
from app.services.quota_service import check_quota, increment_usage
from app.database import supabase

router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


def get_user_id(authorization: str) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token não fornecido")
    token = authorization.split(" ")[1]
    try:
        return supabase.auth.get_user(token).user.id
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


def _quota_error(quota: dict) -> HTTPException:
    return HTTPException(
        status_code=402,
        detail={
            "code":    "quota_exceeded",
            "message": f"Você atingiu o limite de {quota['limit']} CVs no plano Free este mês.",
            "plan":    quota["plan"],
            "used":    quota["used"],
            "limit":   quota["limit"],
            "upgrade": True,
        }
    )


@router.post("/upload")
async def upload_cv(
    file: UploadFile = File(...),
    authorization: str = Header(...),
):
    user_id = get_user_id(authorization)

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Apenas arquivos PDF são aceitos.")

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="Arquivo muito grande. Máximo: 5MB.")

    try:
        text = extract_text_from_pdf(content)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Não foi possível extrair texto do PDF: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=422, detail="O PDF não contém texto extraível.")

    saved = supabase.table("cvs").insert({
        "user_id":   user_id,
        "file_name": file.filename,
        "raw_text":  text[:50000],
    }).execute()

    cv_id = saved.data[0]["id"] if saved.data else None
    return {"id": cv_id, "file_name": file.filename, "text_length": len(text)}


@router.post("/generate")
async def generate_cv_endpoint(
    body: GenerateCVRequest,
    authorization: str = Header(...),
):
    user_id = get_user_id(authorization)

    # ── Verificação de quota ──────────────────────────────────────────────
    quota = check_quota(user_id, "cv_generate")
    if not quota["allowed"]:
        raise _quota_error(quota)

    profile = supabase.table("profiles").select("*") \
        .eq("id", user_id).maybe_single().execute().data or {}

    snapshot = None
    if body.use_profile:
        snap = fetch_snapshot(user_id)
        if snapshot_has_data(snap):
            snapshot = snap

    cv_text = ""
    if body.cv_id:
        cv_result = supabase.table("cvs") \
            .select("raw_text") \
            .eq("id", body.cv_id) \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        if cv_result.data:
            cv_text = cv_result.data.get("raw_text", "")

    if not snapshot and not cv_text:
        raise HTTPException(
            status_code=400,
            detail="Preencha o Perfil Profissional ou envie um PDF antes de gerar o CV."
        )

    platform = body.platform or ""

    # ── Cache — assinatura correta do cache_service.py ────────────────────
    cached = get_cached(
        job_description=body.job_description,
        cv_text=cv_text,
        snapshot=snapshot,
        platform=platform,
    )
    if cached:
        return {
            "content_md":    cached["cv_text"],
            "model_used":    cached.get("model_used"),
            "used_fallback": False,
            "from_cache":    True,
            "quota":         {"used": quota["used"], "limit": quota["limit"]},
        }

    # ── Geração ───────────────────────────────────────────────────────────
    try:
        result = generate_cv(
            profile=profile,
            job_description=body.job_description,
            platform=platform,
            cv_text=cv_text,
            snapshot=snapshot,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erro na IA: {str(e)}")

    # ── Salva no banco ────────────────────────────────────────────────────
    job_saved = supabase.table("job_postings").insert({
        "user_id":     user_id,
        "title":       body.job_title,
        "company":     body.company,
        "platform":    platform,
        "description": body.job_description[:2000],
    }).execute()
    job_id = job_saved.data[0]["id"] if job_saved.data else None

    supabase.table("generated_cvs").insert({
        "user_id":    user_id,
        "job_id":     job_id,
        "content_md": result["cv_text"],
        "ai_model":   result.get("model_used", ""),
        "from_cache": False,
    }).execute()

    # ── Incrementa uso e salva cache ──────────────────────────────────────
    increment_usage(user_id, "cv_generate")

    set_cache(
        user_id=user_id,
        job_description=body.job_description,
        cv_text=cv_text,
        snapshot=snapshot,
        platform=platform,
        content_md=result["cv_text"],
        model_used=result.get("model_used", ""),
    )

    return {
        "content_md":    result["cv_text"],
        "model_used":    result.get("model_used"),
        "used_fallback": result.get("used_fallback", False),
        "from_cache":    False,
        "quota":         {"used": quota["used"] + 1, "limit": quota["limit"]},
    }


@router.get("/generated")
def list_generated_cvs(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("generated_cvs") \
        .select("id, content_md, ai_model, version, created_at, from_cache, job_postings(title, company, platform)") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data or []


@router.get("/list")
def list_cvs(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("cvs") \
        .select("id, file_name, created_at") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data or []
