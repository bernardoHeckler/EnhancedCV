from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional
from datetime import date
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


VALID_STATUSES = {'applied', 'interview', 'offer', 'rejected'}


class ApplicationCreate(BaseModel):
    job_title:  str
    company:    Optional[str] = None
    platform:   Optional[str] = None
    job_url:    Optional[str] = None
    status:     str = 'applied'
    cv_id:      Optional[str] = None
    notes:      Optional[str] = None
    applied_at: Optional[date] = None


class ApplicationUpdate(BaseModel):
    job_title:  Optional[str] = None
    company:    Optional[str] = None
    platform:   Optional[str] = None
    job_url:    Optional[str] = None
    status:     Optional[str] = None
    cv_id:      Optional[str] = None
    notes:      Optional[str] = None
    applied_at: Optional[date] = None
    position:   Optional[int] = None


class MoveRequest(BaseModel):
    status:   str
    position: int


@router.get("")
def list_applications(authorization: str = Header(...)):
    """Retorna todas as candidaturas agrupadas por status."""
    user_id = get_user_id(authorization)
    rows = supabase.table("applications") \
        .select("*, generated_cvs(id, job_postings(title, company))") \
        .eq("user_id", user_id) \
        .order("position") \
        .execute().data or []
    return rows


@router.post("")
def create_application(body: ApplicationCreate, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    if body.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status inválido: {body.status}")

    # Coloca no final da coluna
    count = supabase.table("applications") \
        .select("id", count="exact") \
        .eq("user_id", user_id).eq("status", body.status).execute()
    position = count.count or 0

    data = body.model_dump(exclude_none=True)
    if "applied_at" in data and data["applied_at"]:
        data["applied_at"] = str(data["applied_at"])

    result = supabase.table("applications").insert({
        **data, "user_id": user_id, "position": position
    }).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Erro ao criar candidatura.")
    return result.data[0]


@router.put("/{app_id}")
def update_application(app_id: str, body: ApplicationUpdate, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    if body.status and body.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status inválido: {body.status}")

    data = body.model_dump(exclude_none=True)
    if "applied_at" in data and data["applied_at"]:
        data["applied_at"] = str(data["applied_at"])
    data["updated_at"] = "now()"

    result = supabase.table("applications") \
        .update(data).eq("id", app_id).eq("user_id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Candidatura não encontrada.")
    return result.data[0]


@router.patch("/{app_id}/move")
def move_application(app_id: str, body: MoveRequest, authorization: str = Header(...)):
    """Move um card para outra coluna e/ou posição."""
    user_id = get_user_id(authorization)
    if body.status not in VALID_STATUSES:
        raise HTTPException(status_code=400, detail=f"Status inválido: {body.status}")

    result = supabase.table("applications").update({
        "status": body.status, "position": body.position, "updated_at": "now()"
    }).eq("id", app_id).eq("user_id", user_id).execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Candidatura não encontrada.")
    return result.data[0]


@router.delete("/{app_id}")
def delete_application(app_id: str, authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    supabase.table("applications") \
        .delete().eq("id", app_id).eq("user_id", user_id).execute()
    return {"deleted": True}
