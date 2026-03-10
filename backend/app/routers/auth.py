from fastapi import APIRouter

router = APIRouter()

@router.get("/status")
def auth_status():
    """Auth é gerenciado pelo Supabase no frontend. Este endpoint confirma que o backend está ativo."""
    return {"status": "Auth via Supabase — OK"}
