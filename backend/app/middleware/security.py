"""
backend/app/middleware/security.py

Rate limiting por IP E por user_id.
Adiciona headers de segurança em todas as respostas.
"""

import time
import logging
import re
from collections import defaultdict
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)

# Limites por rota: (max_requests, window_seconds)
RATE_LIMITS = {
    "/cv/generate":              (10,  60),
    "/analysis/compatibility":   (15,  60),
    "/analysis/suggestions":     (5,   60),
    "/pro-profile/extract":      (5,   60),
    "/billing/checkout":         (3,   60),  # Anti-abuse no checkout
    "default":                   (120, 60),
}

BLOCK_AFTER_VIOLATIONS = 10
BLOCK_DURATION_SECONDS = 300

_ip_counts:      dict = defaultdict(list)
_user_counts:    dict = defaultdict(list)
_violations:     dict = defaultdict(int)
_blocked_until:  dict = {}

# Extrai Bearer token sem decodificar o JWT
_TOKEN_RE = re.compile(r"^Bearer ([A-Za-z0-9\-_\.]+)$")


def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _get_user_id_from_token(request: Request) -> str | None:
    """Extrai o sub (user_id) do JWT sem verificação criptográfica."""
    auth = request.headers.get("authorization", "")
    m = _TOKEN_RE.match(auth)
    if not m:
        return None
    try:
        import base64, json
        parts = m.group(1).split(".")
        if len(parts) < 2:
            return None
        padded = parts[1] + "=" * (-len(parts[1]) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded))
        return payload.get("sub")
    except Exception:
        return None


def _get_limit(path: str) -> tuple[int, int]:
    for prefix, limit in RATE_LIMITS.items():
        if prefix != "default" and path.startswith(prefix):
            return limit
    return RATE_LIMITS["default"]


class SecurityMiddleware(BaseHTTPMiddleware):

    async def dispatch(self, request: Request, call_next):
        ip      = _get_client_ip(request)
        path    = request.url.path
        now     = time.time()

        # 1. Verifica bloqueio de IP
        if ip in _blocked_until:
            if now < _blocked_until[ip]:
                logger.warning(f"[Security] IP bloqueado: {ip}")
                return Response(
                    content='{"detail":"Muitas requisições. Tente novamente em alguns minutos."}',
                    status_code=429,
                    media_type="application/json",
                )
            else:
                del _blocked_until[ip]
                _violations[ip] = 0

        max_req, window = _get_limit(path)

        # 2. Rate limit por IP
        ip_key = f"ip:{ip}:{path}"
        _ip_counts[ip_key] = [t for t in _ip_counts[ip_key] if now - t < window]
        _ip_counts[ip_key].append(now)

        if len(_ip_counts[ip_key]) > max_req:
            _violations[ip] += 1
            if _violations[ip] >= BLOCK_AFTER_VIOLATIONS:
                _blocked_until[ip] = now + BLOCK_DURATION_SECONDS
                logger.warning(f"[Security] IP bloqueado por violações: {ip}")
            return Response(
                content='{"detail":"Limite de requisições excedido. Aguarde um momento."}',
                status_code=429,
                media_type="application/json",
                headers={"Retry-After": str(window)},
            )

        # 3. Rate limit por user_id (mais restritivo para endpoints de IA)
        user_id = _get_user_id_from_token(request)
        if user_id and path in ("/cv/generate", "/analysis/compatibility", "/analysis/suggestions"):
            user_key = f"user:{user_id}:{path}"
            user_limit = max(1, max_req // 2)  # metade do limite de IP por usuário
            _user_counts[user_key] = [t for t in _user_counts[user_key] if now - t < window]
            _user_counts[user_key].append(now)

            if len(_user_counts[user_key]) > user_limit:
                logger.warning(f"[Security] Rate limit por user: {user_id} → {path}")
                return Response(
                    content='{"detail":"Você está fazendo muitas requisições. Aguarde um momento."}',
                    status_code=429,
                    media_type="application/json",
                    headers={"Retry-After": str(window)},
                )

        # 4. Processa request
        response = await call_next(request)

        # 5. Security headers
        response.headers["X-Content-Type-Options"]    = "nosniff"
        response.headers["X-Frame-Options"]           = "DENY"
        response.headers["X-XSS-Protection"]          = "1; mode=block"
        response.headers["Referrer-Policy"]           = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"]        = "camera=(), microphone=(), geolocation=()"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"]   = (
            "default-src 'self'; "
            "script-src 'self'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "connect-src 'self' https://api.abacatepay.com"
        )

        for h in ("server", "x-powered-by"):
            try:
                del response.headers[h]
            except KeyError:
                pass

        return response
