"""
backend/app/routers/models.py

Endpoint para consultar modelos disponíveis e configuração atual.
Útil para a página de configurações do frontend.
"""

from fastapi import APIRouter, Header
from app.database import supabase
from app.services.model_router import ROUTES, MODEL_LABELS, TaskType

router = APIRouter()


def get_user_id(authorization: str) -> str:
    from fastapi import HTTPException
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token não fornecido")
    token = authorization.split(" ")[1]
    try:
        return supabase.auth.get_user(token).user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido")


@router.get("/config")
def get_models_config(authorization: str = Header(...)):
    """Retorna a configuração atual de modelos por tarefa."""
    get_user_id(authorization)

    task_labels = {
        TaskType.CV_GENERATION:    "Geração de CV",
        TaskType.COMPATIBILITY:    "Análise de compatibilidade",
        TaskType.PROFILE_SUGGEST:  "Sugestões de perfil",
        TaskType.LINKEDIN_ANALYSIS: "Análise LinkedIn",
    }

    return {
        "routing": [
            {
                "task":         task.value,
                "task_label":   task_labels[task],
                "primary":      MODEL_LABELS.get(route.primary, route.primary.value),
                "primary_id":   route.primary.value,
                "fallback":     MODEL_LABELS.get(route.fallback, route.fallback.value),
                "fallback_id":  route.fallback.value,
                "max_tokens":   route.max_tokens,
                "temperature":  route.temperature,
            }
            for task, route in ROUTES.items()
        ],
        "strategy": "automatic",
        "description": (
            "O sistema escolhe automaticamente o modelo mais adequado para cada tarefa. "
            "Se o modelo principal atingir o limite diário, o fallback é acionado automaticamente."
        ),
    }
