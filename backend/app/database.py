"""
backend/app/database.py

Força HTTP/1.1 no cliente httpx do Supabase.

Motivo: o pacote `h2` está instalado como dependência transitiva, fazendo o
httpx negociar HTTP/2 automaticamente. No Render free tier, após a hibernação
(15min inativo), a connection pool HTTP/2 fica stale e todas as requests
falham com "Server disconnected" / "RemoteProtocolError".

Solução: substituir o transport do postgrest por um HTTPTransport com
http2=False e retries=1 (tenta reconectar 1x automaticamente).
"""

import httpx
from supabase import create_client, Client
from app.config import settings


def _build_client() -> Client:
    client = create_client(
        settings.supabase_url,
        settings.supabase_service_key,
    )

    # Captura sessão existente para preservar base_url e headers de autenticação
    old = client.postgrest.session

    # Substitui por transporte HTTP/1.1 com retry automático
    transport = httpx.HTTPTransport(http2=False, retries=1)

    client.postgrest.session = httpx.Client(
        transport=transport,
        base_url=str(old.base_url),
        headers=dict(old.headers),
        timeout=httpx.Timeout(30.0),
    )

    return client


supabase: Client = _build_client()
