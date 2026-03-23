"""
backend/app/routers/billing.py

Integração com AbacatePay v1.
Documentação: https://docs.abacatepay.com/pages/v1/webhooks

IMPORTANTES diferenças da v1:
  - Secret do webhook vai como query param na URL, NÃO como HMAC header
  - user_id é passado no campo `externalId` do billing (não em metadata)
  - Eventos disponíveis: billing.paid, billing.disputed, subscription.canceled
  - URL do webhook: https://enhancedcv-api.onrender.com/billing/webhook?webhookSecret=SEU_SECRET
"""

import os
import logging
from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Header, Request, Query
from pydantic import BaseModel
from app.database import supabase
from app.services.quota_service import get_user_plan, get_usage_summary

logger = logging.getLogger(__name__)
router = APIRouter()

ABACATEPAY_API_KEY      = os.getenv("ABACATEPAY_API_KEY", "")
ABACATEPAY_WEBHOOK_SECRET = os.getenv("ABACATEPAY_WEBHOOK_SECRET", "")
FRONTEND_URL            = os.getenv("FRONTEND_URL", "http://localhost:3000")
ABACATEPAY_API_URL      = "https://api.abacatepay.com/v1"

# Preço do plano Pro em centavos (R$39,00 = 3900)
PRO_PLAN_PRICE_CENTS = 3900


# ── Auth helper ───────────────────────────────────────────────────────────

def get_user_id(authorization: str) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Token não fornecido")
    token = authorization.split(" ")[1]
    try:
        return supabase.auth.get_user(token).user.id
    except Exception:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")


def get_user_profile(user_id: str) -> dict:
    try:
        result = supabase.table("profiles") \
            .select("email, full_name") \
            .eq("id", user_id) \
            .maybe_single() \
            .execute()
        return result.data or {}
    except Exception:
        return {}


# ── Schemas ───────────────────────────────────────────────────────────────

class CheckoutRequest(BaseModel):
    cpf: str   # CPF do cliente — obrigatório para Pix na AbacatePay


# ── Endpoints ─────────────────────────────────────────────────────────────

@router.get("/plan")
def get_my_plan(authorization: str = Header(...)):
    """Retorna plano atual + resumo de uso mensal do usuário."""
    user_id = get_user_id(authorization)
    summary = get_usage_summary(user_id)

    try:
        sub = supabase.table("subscriptions") \
            .select("plan, status, current_period_end, created_at") \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        subscription = sub.data or {}
    except Exception:
        subscription = {}

    return {**summary, "subscription": subscription}


@router.post("/checkout")
def create_checkout(body: CheckoutRequest, authorization: str = Header(...)):
    """
    Cria um billing mensal via AbacatePay.
    Retorna a URL do checkout Pix para redirecionar o usuário.
    """
    if not ABACATEPAY_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="Pagamentos ainda não configurados. Tente novamente em breve."
        )

    user_id = get_user_id(authorization)

    if get_user_plan(user_id) in ("pro", "admin"):
        raise HTTPException(status_code=400, detail="Você já tem o plano Pro ativo.")

    # Valida CPF (apenas dígitos, 11 caracteres)
    cpf_clean = body.cpf.replace(".", "").replace("-", "").replace(" ", "")
    if not cpf_clean.isdigit() or len(cpf_clean) != 11:
        raise HTTPException(status_code=422, detail="CPF inválido. Digite os 11 dígitos.")

    profile = get_user_profile(user_id)
    email   = profile.get("email", "")
    name    = profile.get("full_name", "Usuário EnhancedCV")

    try:
        import httpx

        # O user_id vai no externalId — usado para identificar o usuário no webhook
        payload = {
            "frequency": "MONTHLY",
            "externalId": user_id,          # ← chave para identificar no webhook
            "returnUrl": f"{FRONTEND_URL}/dashboard",
            "completionUrl": f"{FRONTEND_URL}/upgrade/success",
            "customer": {
                "name":     name,
                "email":    email,
                "cellphone": "",
                "taxId":    cpf_clean,       # CPF sem formatação
            },
            "products": [
                {
                    "externalId":  f"pro-monthly",
                    "name":        "EnhancedCV Pro — Mensal",
                    "description": "CVs ilimitados, análises ilimitadas e importação de PDF",
                    "quantity":    1,
                    "price":       PRO_PLAN_PRICE_CENTS,  # em centavos
                }
            ],
        }

        with httpx.Client(timeout=15) as client:
            resp = client.post(
                f"{ABACATEPAY_API_URL}/billing/create",
                json=payload,
                headers={
                    "Authorization": f"Bearer {ABACATEPAY_API_KEY}",
                    "Content-Type":  "application/json",
                },
            )

        response_data = resp.json()
        logger.info(f"[billing] AbacatePay response: {resp.status_code}")

        if not resp.is_success:
            logger.error(f"[billing] AbacatePay error: {response_data}")
            raise HTTPException(
                status_code=502,
                detail="Erro ao criar pagamento. Verifique os dados e tente novamente."
            )

        # AbacatePay v1 retorna { data: { id, url, ... }, error: null, success: true }
        billing_data = response_data.get("data", {})
        billing_id   = billing_data.get("id")
        billing_url  = billing_data.get("url")

        if not billing_url:
            logger.error(f"[billing] URL não retornada: {response_data}")
            raise HTTPException(status_code=502, detail="Erro ao gerar link de pagamento.")

        # Salva o billing_id pendente na subscription
        supabase.table("subscriptions") \
            .update({"abacatepay_billing_id": billing_id}) \
            .eq("user_id", user_id) \
            .execute()

        return {
            "checkout_url": billing_url,
            "billing_id":   billing_id,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[billing] Erro inesperado no checkout: {e}")
        raise HTTPException(status_code=502, detail="Erro interno ao processar pagamento.")


@router.post("/webhook")
async def abacatepay_webhook(
    request: Request,
    webhookSecret: str = Query(default=""),   # AbacatePay v1 envia o secret como query param
):
    """
    Recebe eventos da AbacatePay v1.

    URL configurada no dashboard AbacatePay:
    https://enhancedcv-api.onrender.com/billing/webhook?webhookSecret=SEU_SECRET

    Eventos tratados:
      billing.paid         → ativa plano Pro (pagamento + renovações mensais)
      billing.disputed     → suspende acesso até resolução
      subscription.canceled → rebaixa para free
    """
    # Valida o secret da query param
    if ABACATEPAY_WEBHOOK_SECRET and webhookSecret != ABACATEPAY_WEBHOOK_SECRET:
        logger.warning("[billing] Webhook com secret inválido")
        raise HTTPException(status_code=401, detail="Secret inválido")

    try:
        payload = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Payload JSON inválido")

    event   = payload.get("event", "")
    dev_mode = payload.get("devMode", False)
    data    = payload.get("data", {})

    # externalId contém o user_id definido no checkout
    user_id = data.get("externalId")

    logger.info(f"[billing] Evento: {event} | user: {user_id} | dev: {dev_mode}")

    if not user_id:
        logger.warning(f"[billing] Webhook sem externalId: {payload}")
        return {"ok": True}

    # ── billing.paid — pagamento confirmado ou renovação mensal ──────────
    if event == "billing.paid":
        period_end = datetime.now() + timedelta(days=32)

        supabase.table("subscriptions").update({
            "plan":                  "pro",
            "status":                "active",
            "abacatepay_billing_id": data.get("id"),
            "current_period_start":  datetime.now().isoformat(),
            "current_period_end":    period_end.isoformat(),
        }).eq("user_id", user_id).execute()

        logger.info(f"[billing] ✅ Plano Pro ativado: {user_id}")

    # ── billing.disputed — disputa/chargeback ────────────────────────────
    elif event == "billing.disputed":
        supabase.table("subscriptions").update({
            "status": "past_due",
        }).eq("user_id", user_id).execute()

        logger.warning(f"[billing] ⚠️ Disputa aberta: {user_id}")

    # ── subscription.canceled — assinatura cancelada ─────────────────────
    elif event == "subscription.canceled":
        supabase.table("subscriptions").update({
            "plan":         "free",
            "status":       "cancelled",
            "cancelled_at": datetime.now().isoformat(),
        }).eq("user_id", user_id).execute()

        logger.info(f"[billing] Plano rebaixado para free: {user_id}")

    else:
        logger.info(f"[billing] Evento ignorado: {event}")

    return {"ok": True}


@router.post("/cancel")
def cancel_subscription(authorization: str = Header(...)):
    """Registra cancelamento da assinatura Pro do usuário."""
    user_id = get_user_id(authorization)
    plan    = get_user_plan(user_id)

    if plan not in ("pro",):
        raise HTTPException(
            status_code=400,
            detail="Você não tem uma assinatura ativa para cancelar."
        )

    supabase.table("subscriptions").update({
        "status":       "cancelled",
        "cancelled_at": datetime.now().isoformat(),
    }).eq("user_id", user_id).execute()

    return {
        "cancelled": True,
        "message": "Assinatura registrada para cancelamento. Você continua Pro até o fim do período pago."
    }
