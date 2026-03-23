"""
backend/app/services/quota_service.py

Controla o uso de features por usuário e plano.
Chamado pelos routers antes de executar operações que consomem IA.
"""

from datetime import datetime
from app.database import supabase
import logging

logger = logging.getLogger(__name__)

# Limites locais como fallback (caso a tabela plan_limits esteja inacessível)
FALLBACK_LIMITS = {
    "free":  {"cv_generate": 3, "compatibility": 3, "suggestions": 1, "cv_import": 0},
    "pro":   {"cv_generate": -1, "compatibility": -1, "suggestions": -1, "cv_import": 5},
    "admin": {"cv_generate": -1, "compatibility": -1, "suggestions": -1, "cv_import": -1},
}


def _current_month() -> str:
    return datetime.now().strftime("%Y-%m")


def get_user_plan(user_id: str) -> str:
    """Retorna o plano atual do usuário ('free', 'pro', 'admin')."""
    try:
        result = supabase.table("subscriptions") \
            .select("plan, status") \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()

        if not result.data:
            return "free"

        # Se assinatura cancelada ou vencida, trata como free
        if result.data.get("status") not in ("active", "trialing"):
            return "free"

        return result.data.get("plan", "free")
    except Exception as e:
        logger.warning(f"[quota] Erro ao buscar plano de {user_id}: {e}")
        return "free"


def get_plan_limit(plan: str, action: str) -> int:
    """Retorna o limite mensal para uma ação em um plano. -1 = ilimitado."""
    try:
        result = supabase.table("plan_limits") \
            .select(action) \
            .eq("plan", plan) \
            .maybe_single() \
            .execute()

        if result.data and action in result.data:
            return result.data[action]
    except Exception as e:
        logger.warning(f"[quota] Erro ao buscar limite {plan}/{action}: {e}")

    return FALLBACK_LIMITS.get(plan, FALLBACK_LIMITS["free"]).get(action, 0)


def get_current_usage(user_id: str, action: str) -> int:
    """Retorna quantas vezes o usuário usou essa action no mês atual."""
    month = _current_month()
    try:
        result = supabase.table("usage_logs") \
            .select("count") \
            .eq("user_id", user_id) \
            .eq("action", action) \
            .eq("month", month) \
            .maybe_single() \
            .execute()

        if result.data:
            return result.data.get("count", 0)
        return 0
    except Exception as e:
        logger.warning(f"[quota] Erro ao buscar uso {user_id}/{action}: {e}")
        return 0


def check_quota(user_id: str, action: str) -> dict:
    """
    Verifica se o usuário pode executar a ação.

    Retorna:
        { "allowed": bool, "plan": str, "used": int, "limit": int, "remaining": int }
    """
    plan = get_user_plan(user_id)
    limit = get_plan_limit(plan, action)

    # Admin e Pro com limite -1 = sempre permitido
    if limit == -1:
        return {
            "allowed": True,
            "plan": plan,
            "used": 0,
            "limit": -1,
            "remaining": -1,
        }

    used = get_current_usage(user_id, action)
    remaining = max(0, limit - used)

    return {
        "allowed": used < limit,
        "plan": plan,
        "used": used,
        "limit": limit,
        "remaining": remaining,
    }


def increment_usage(user_id: str, action: str) -> None:
    """
    Incrementa o contador de uso do usuário para a ação no mês atual.
    Usa UPSERT para criar ou incrementar atomicamente.
    """
    month = _current_month()
    try:
        # Tenta atualizar registro existente
        existing = supabase.table("usage_logs") \
            .select("id, count") \
            .eq("user_id", user_id) \
            .eq("action", action) \
            .eq("month", month) \
            .maybe_single() \
            .execute()

        if existing.data:
            supabase.table("usage_logs") \
                .update({"count": existing.data["count"] + 1}) \
                .eq("id", existing.data["id"]) \
                .execute()
        else:
            supabase.table("usage_logs") \
                .insert({
                    "user_id": user_id,
                    "action":  action,
                    "month":   month,
                    "count":   1,
                }) \
                .execute()
    except Exception as e:
        logger.error(f"[quota] Erro ao incrementar uso {user_id}/{action}: {e}")


def get_usage_summary(user_id: str) -> dict:
    """
    Retorna resumo completo do uso e limites do usuário no mês atual.
    Usado na página de configurações/plano do frontend.
    """
    plan = get_user_plan(user_id)
    month = _current_month()
    actions = ["cv_generate", "compatibility", "suggestions", "cv_import"]

    try:
        usage_rows = supabase.table("usage_logs") \
            .select("action, count") \
            .eq("user_id", user_id) \
            .eq("month", month) \
            .execute()

        usage_map = {r["action"]: r["count"] for r in (usage_rows.data or [])}
    except Exception:
        usage_map = {}

    summary = {}
    for action in actions:
        limit = get_plan_limit(plan, action)
        used  = usage_map.get(action, 0)
        summary[action] = {
            "used":      used,
            "limit":     limit,
            "remaining": -1 if limit == -1 else max(0, limit - used),
            "unlimited": limit == -1,
        }

    return {
        "plan":  plan,
        "month": month,
        "usage": summary,
    }
