import hashlib
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional
from app.services.ai_service import analyze_compatibility, suggest_profile_improvements
from app.database import supabase

router = APIRouter()


def get_user_id(authorization: str) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token não fornecido")
    token = authorization.split(" ")[1]
    try:
        return supabase.auth.get_user(token).user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")


def fetch_snapshot(user_id: str) -> dict:
    """
    Busca as 7 tabelas do perfil de forma SEQUENCIAL.
    ThreadPoolExecutor foi removido — causa ConnectionTerminated no Render free tier
    por esgotar o pool HTTP/2 do httpx com múltiplas conexões simultâneas.
    """
    tables = ["target_jobs", "skills", "experiences", "projects",
              "education", "certifications", "languages"]
    result = {}
    for table in tables:
        try:
            data = supabase.table(table).select("*").eq("user_id", user_id).execute().data
            result[table] = data or []
        except Exception as e:
            import logging
            logging.getLogger(__name__).warning(f"[fetch_snapshot] falha em {table}: {e}")
            result[table] = []
    return result


def get_missing_sections(user_id: str) -> list:
    """Retorna quais seções (das 7) estão vazias."""
    snapshot = fetch_snapshot(user_id)
    section_labels = {
        "target_jobs":    "Empregos alvo",
        "skills":         "Habilidades",
        "experiences":    "Experiências",
        "projects":       "Projetos",
        "education":      "Educação",
        "certifications": "Certificações",
        "languages":      "Idiomas",
    }
    return [
        {"section": table, "label": label}
        for table, label in section_labels.items()
        if not snapshot.get(table)
    ]


def job_hash(job_title: str, company: str, job_description: str) -> str:
    key = f"{(job_title or '').strip().lower()}|{(company or '').strip().lower()}|{job_description.strip()[:500]}"
    return hashlib.sha256(key.encode()).hexdigest()[:16]


# ── Schemas ───────────────────────────────────────────

class CompatibilityRequest(BaseModel):
    job_description: str
    job_title:   Optional[str] = None
    company:     Optional[str] = None
    cv_id:       Optional[str] = None
    use_profile: bool = True
    force_new:   bool = False


# ── Endpoints ─────────────────────────────────────────

@router.post("/compatibility")
def compatibility_analysis(body: CompatibilityRequest, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    jh = job_hash(body.job_title or "", body.company or "", body.job_description)

    if not body.force_new:
        existing = supabase.table("compatibility_analyses") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("job_hash", jh) \
            .order("created_at", desc=True) \
            .limit(1) \
            .execute().data
        if existing:
            return {**existing[0]["result_json"], "cached": True,
                    "cached_at": existing[0]["created_at"], "analysis_id": existing[0]["id"]}

    profile = supabase.table("profiles").select("*") \
        .eq("id", user_id).maybe_single().execute().data or {}

    snapshot = None
    if body.use_profile:
        snap = fetch_snapshot(user_id)
        if any(len(v) > 0 for v in snap.values()):
            snapshot = snap

    cv_text = ""
    if body.cv_id:
        cv_result = supabase.table("cvs") \
            .select("raw_text").eq("id", body.cv_id).eq("user_id", user_id).maybe_single().execute()
        if cv_result.data:
            cv_text = cv_result.data.get("raw_text", "")

    if not snapshot and not cv_text:
        raise HTTPException(status_code=400,
            detail="Preencha o Perfil Profissional ou envie um PDF antes de analisar.")

    try:
        result = analyze_compatibility(
            profile=profile,
            job_description=body.job_description,
            snapshot=snapshot,
            cv_text=cv_text,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erro na IA: {str(e)}")

    saved = supabase.table("compatibility_analyses").insert({
        "user_id":         user_id,
        "job_title":       body.job_title,
        "company":         body.company,
        "job_description": body.job_description[:2000],
        "score":           result.get("score"),
        "nivel":           result.get("nivel"),
        "job_hash":        jh,
        "result_json":     result,
    }).execute()

    analysis_id = saved.data[0]["id"] if saved.data else None
    return {**result, "cached": False, "analysis_id": analysis_id}


@router.get("/compatibility/history")
def compatibility_history(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result = supabase.table("compatibility_analyses") \
        .select("id, job_title, company, score, nivel, created_at, result_json") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .execute()
    return result.data or []


@router.delete("/compatibility/{analysis_id}")
def delete_analysis(analysis_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("compatibility_analyses") \
        .delete() \
        .eq("id", analysis_id) \
        .eq("user_id", user_id) \
        .execute()
    return {"deleted": True}


@router.get("/suggestions")
def profile_suggestions(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    profile = supabase.table("profiles") \
        .select("profile_suggestions, profile_suggestions_at") \
        .eq("id", user_id).maybe_single().execute().data or {}

    if profile.get("profile_suggestions"):
        return {
            **profile["profile_suggestions"],
            "cached": True,
            "generated_at": profile.get("profile_suggestions_at"),
        }
    return {"cached": False, "empty": True}


@router.post("/suggestions/refresh")
def refresh_suggestions(authorization: str = Header(...)):
    user_id = get_user_id(authorization)

    snapshot = fetch_snapshot(user_id)
    if not any(len(v) > 0 for v in snapshot.values()):
        raise HTTPException(status_code=400,
            detail="Perfil vazio. Preencha o Perfil Profissional primeiro.")

    jobs_result = supabase.table("job_postings") \
        .select("title, company, description") \
        .eq("user_id", user_id) \
        .order("created_at", desc=True) \
        .limit(5).execute()

    recent_jobs = []
    for j in (jobs_result.data or []):
        parts = []
        if j.get("title"):       parts.append(f"Vaga: {j['title']}")
        if j.get("company"):     parts.append(f"Empresa: {j['company']}")
        if j.get("description"): parts.append(j["description"][:800])
        if parts:
            recent_jobs.append("\n".join(parts))

    if not recent_jobs:
        recent_jobs = ["Nenhuma vaga registrada — análise baseada apenas no perfil."]

    try:
        result = suggest_profile_improvements(snapshot=snapshot, recent_jobs=recent_jobs)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Erro na IA: {str(e)}")

    supabase.table("profiles").update({
        "profile_suggestions":    result,
        "profile_suggestions_at": "now()",
    }).eq("id", user_id).execute()

    return {**result, "cached": False, "generated_at": None}


@router.get("/dashboard-stats")
def dashboard_stats(authorization: str = Header(...)):
    """
    Todas as queries executadas de forma SEQUENCIAL.
    ThreadPoolExecutor removido — causa ConnectionTerminated no Render free tier.
    """
    user_id = get_user_id(authorization)

    cvs = supabase.table("generated_cvs") \
        .select("id, created_at, job_postings(title, company, platform)") \
        .eq("user_id", user_id).order("created_at", desc=True).execute().data or []

    profile = supabase.table("profiles") \
        .select("profile_complete, profile_suggestions, profile_suggestions_at") \
        .eq("id", user_id).maybe_single().execute().data or {}

    last_analysis_data = supabase.table("compatibility_analyses") \
        .select("score, nivel, job_title, created_at") \
        .eq("user_id", user_id).order("created_at", desc=True).limit(1).execute().data

    snapshot = fetch_snapshot(user_id)

    platform_counts: dict = {}
    for cv in cvs:
        plat = (cv.get("job_postings") or {}).get("platform") or "Não informada"
        platform_counts[plat] = platform_counts.get(plat, 0) + 1

    sections_filled = sum(1 for v in snapshot.values() if len(v) > 0)

    return {
        "total_cvs_generated":     len(cvs),
        "platform_breakdown":      platform_counts,
        "profile_complete":        profile.get("profile_complete", False),
        "profile_sections_filled": sections_filled,
        "profile_sections_total":  7,
        "recent_cvs":              cvs[:5],
        "last_compatibility":      last_analysis_data[0] if last_analysis_data else None,
        "has_suggestions":         bool(profile.get("profile_suggestions")),
        "suggestions_at":          profile.get("profile_suggestions_at"),
    }


@router.get("/dashboard-charts")
def dashboard_charts(authorization: str = Header(...)):
    """
    Todas as queries executadas de forma SEQUENCIAL.
    ThreadPoolExecutor removido — causa ConnectionTerminated no Render free tier.
    """
    user_id = get_user_id(authorization)

    # Query 1: CVs por plataforma
    platforms_raw = supabase.table("job_postings") \
        .select("platform").eq("user_id", user_id).execute()
    counts: dict = {}
    for row in platforms_raw.data:
        p = row.get("platform") or "Não informada"
        counts[p] = counts.get(p, 0) + 1
    platforms = [
        {"platform": k, "count": v}
        for k, v in sorted(counts.items(), key=lambda x: -x[1])
    ]

    # Query 2: Funil do Kanban
    kanban_raw = supabase.table("applications") \
        .select("status").eq("user_id", user_id).execute()
    order  = ["applied", "interview", "offer", "rejected"]
    labels = {"applied": "Aplicado", "interview": "Entrevista",
               "offer": "Oferta", "rejected": "Rejeitado"}
    kanban_counts = {s: 0 for s in order}
    for row in kanban_raw.data:
        s = row.get("status", "applied")
        if s in kanban_counts:
            kanban_counts[s] += 1
    kanban = [{"status": s, "label": labels[s], "count": kanban_counts[s]} for s in order]

    # Query 3: Evolução do score
    scores_raw = supabase.table("compatibility_analyses") \
        .select("score,company,job_title,created_at") \
        .eq("user_id", user_id) \
        .order("created_at", desc=False) \
        .limit(20).execute()
    scores = []
    for row in scores_raw.data:
        raw_date = row.get("created_at", "")
        short = ""
        if raw_date and len(raw_date) >= 10:
            parts = raw_date[:10].split("-")
            short = f"{parts[2]}/{parts[1]}"
        scores.append({
            "date":      short,
            "score":     row.get("score", 0),
            "label":     f"{row.get('company', '')} — {row.get('job_title', '')}",
            "full_date": raw_date[:10] if raw_date else "",
        })

    # Taxas de conversão
    def get_count(status: str) -> int:
        item = next((x for x in kanban if x["status"] == status), None)
        return item["count"] if item else 0

    applied   = get_count("applied")
    interview = get_count("interview")
    offer     = get_count("offer")
    total     = applied + interview + offer + get_count("rejected")

    conversions = []
    if total > 0:
        conversions.append({
            "from": "Aplicado", "to": "Entrevista",
            "rate": round(interview / total * 100),
            "numerator": interview, "denominator": total,
        })
    if applied > 0:
        conversions.append({
            "from": "Entrevista", "to": "Oferta",
            "rate": round(interview / max(applied, 1) * 100),
            "numerator": interview, "denominator": applied,
        })
    if interview > 0:
        conversions.append({
            "from": "Oferta", "to": "Contratado",
            "rate": round(offer / max(interview, 1) * 100),
            "numerator": offer, "denominator": interview,
        })

    return {
        "cvs_by_platform":  platforms,
        "kanban_funnel":    kanban,
        "score_evolution":  scores,
        "conversion_rates": conversions,
        "totals": {
            "total_applications": total,
            "total_cvs":          sum(p["count"] for p in platforms),
            "avg_score":          round(sum(s["score"] for s in scores) / len(scores)) if scores else 0,
        }
    }


@router.get("/profile-missing-sections")
def profile_missing_sections(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    missing = get_missing_sections(user_id)
    return {
        "data": {
            "missing_sections":      missing,
            "total_sections":        7,
            "filled_sections":       7 - len(missing),
            "completion_percentage": round((7 - len(missing)) / 7 * 100),
        }
    }
