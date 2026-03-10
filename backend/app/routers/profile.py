from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, List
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


def safe_execute(query):
    """
    Executa uma query e retorna o resultado ou None em caso de erro.
    Previne AttributeError quando execute() retorna None
    (ocorre em cold start com conexão HTTP/2 stale).
    """
    try:
        result = query.execute()
        return result
    except Exception:
        return None


class OtherLink(BaseModel):
    label: str
    url:   str


class ProfileUpdate(BaseModel):
    full_name:     Optional[str]             = None
    email:         Optional[str]             = None
    phone:         Optional[str]             = None
    city:          Optional[str]             = None
    state:         Optional[str]             = None
    country:       Optional[str]             = None
    job_type:      Optional[List[str]]       = None
    linkedin_url:  Optional[str]             = None
    github_url:    Optional[str]             = None
    portfolio_url: Optional[str]             = None
    blog_url:      Optional[str]             = None
    instagram_url: Optional[str]             = None
    other_links:   Optional[List[OtherLink]] = None
    avatar_url:    Optional[str]             = None


@router.get("/me")
def get_profile(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result  = safe_execute(
        supabase.table("profiles").select("*").eq("id", user_id).maybe_single()
    )
    # None = falha de conexão (cold start), data vazia = perfil não existe
    if result is None or not result.data:
        raise HTTPException(status_code=404, detail="Perfil não encontrado")
    return result.data


@router.put("/me")
def update_profile(body: ProfileUpdate, authorization: str = Header(...)):
    """
    Upsert: cria a linha se não existir, atualiza se existir.
    Nunca falha com 400 por linha ausente.
    """
    user_id = get_user_id(authorization)
    data    = body.model_dump(exclude_none=True)

    if "other_links" in data:
        data["other_links"] = [
            lnk.model_dump() if hasattr(lnk, "model_dump") else lnk
            for lnk in data["other_links"]
        ]

    data["id"] = user_id
    result = safe_execute(
        supabase.table("profiles").upsert(data, on_conflict="id")
    )
    if result is None or not result.data:
        raise HTTPException(status_code=500, detail="Erro ao atualizar perfil. Tente novamente.")
    return result.data[0]


@router.post("/me/avatar")
def update_avatar(body: dict, authorization: str = Header(...)):
    user_id    = get_user_id(authorization)
    avatar_url = body.get("avatar_url", "")
    result     = safe_execute(
        supabase.table("profiles").upsert(
            {"id": user_id, "avatar_url": avatar_url}, on_conflict="id"
        )
    )
    if result is None or not result.data:
        raise HTTPException(status_code=500, detail="Erro ao atualizar avatar.")
    return result.data[0]


@router.post("/me/complete-onboarding")
def complete_onboarding(authorization: str = Header(...)):
    user_id = get_user_id(authorization)
    result  = safe_execute(
        supabase.table("profiles").upsert(
            {"id": user_id, "onboarding_done": True, "profile_complete": True},
            on_conflict="id",
        )
    )
    if result is None or not result.data:
        raise HTTPException(status_code=500, detail="Erro ao concluir onboarding.")
    return {"onboarding_done": True}
