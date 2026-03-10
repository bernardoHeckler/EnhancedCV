"""
backend/app/middleware/security.py
"""

import time
import logging
from collections import defaultdict
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger(__name__)

RATE_LIMITS = {
    "/cv/generate":              (10,  60),
    "/analysis/compatibility":   (15,  60),
    "/analysis/suggestions":     (5,   60),
    "/linkedin/analyze":         (5,   60),
    "default":                   (120, 60),
}

BLOCK_AFTER_VIOLATIONS = 10
BLOCK_DURATION_SECONDS = 300

_request_counts: dict = defaultdict(list)
_violations:     dict = defaultdict(int)
_blocked_until:  dict = {}


def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _get_limit(path: str) -> tuple[int, int]:
    for prefix, limit in RATE_LIMITS.items():
        if prefix != "default" and path.startswith(prefix):
            return limit
    return RATE_LIMITS["default"]


class SecurityMiddleware(BaseHTTPMiddleware):

    async def dispatch(self, request: Request, call_next):
        ip   = _get_client_ip(request)
        path = request.url.path
        now  = time.time()

        # 1. Verificar se IP está bloqueado
        if ip in _blocked_until:
            if now < _blocked_until[ip]:
                logger.warning(f"[Security] IP bloqueado tentou acesso: {ip}")
                return Response(
                    content='{"detail":"Muitas requisições. Tente novamente em alguns minutos."}',
                    status_code=429,
                    media_type="application/json",
                )
            else:
                del _blocked_until[ip]
                _violations[ip] = 0

        # 2. Rate limiting
        max_req, window = _get_limit(path)
        key = f"{ip}:{path}"

        _request_counts[key] = [t for t in _request_counts[key] if now - t < window]
        _request_counts[key].append(now)

        if len(_request_counts[key]) > max_req:
            _violations[ip] += 1
            if _violations[ip] >= BLOCK_AFTER_VIOLATIONS:
                _blocked_until[ip] = now + BLOCK_DURATION_SECONDS
                logger.warning(f"[Security] IP bloqueado por violações repetidas: {ip}")
            logger.warning(f"[Security] Rate limit excedido: {ip} → {path}")
            return Response(
                content='{"detail":"Limite de requisições excedido. Aguarde um momento."}',
                status_code=429,
                media_type="application/json",
                headers={"Retry-After": str(window)},
            )

        # 3. Processar request
        response = await call_next(request)

        # 4. Security headers
        response.headers["X-Content-Type-Options"]    = "nosniff"
        response.headers["X-Frame-Options"]           = "DENY"
        response.headers["X-XSS-Protection"]          = "1; mode=block"
        response.headers["Referrer-Policy"]           = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"]        = "camera=(), microphone=(), geolocation=()"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

        # Remove headers que revelam stack (MutableHeaders usa del, não pop)
        for h in ("server", "x-powered-by"):
            try:
                del response.headers[h]
            except KeyError:
                pass

        return response
