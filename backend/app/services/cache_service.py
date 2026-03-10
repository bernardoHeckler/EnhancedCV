"""
backend/app/services/cache_service.py

Cache de respostas da IA usando Supabase como storage.
TTL: 24 horas. Chave: SHA-256(job_description + cv_text + snapshot + platform).
Falhas no cache nunca bloqueiam a geração — são silenciosas.
"""

import hashlib
import json
from datetime import datetime, timezone
from typing import Optional
from app.database import supabase

CACHE_TTL_HOURS = 24


def _make_cache_key(
    job_description: str,
    cv_text: str,
    snapshot: Optional[dict],
    platform: str,
) -> str:
    payload = {
        "job":      job_description.strip().lower(),
        "cv":       cv_text.strip().lower(),
        "platform": platform.strip().lower(),
        "snapshot": json.dumps(snapshot or {}, sort_keys=True),
    }
    raw = json.dumps(payload, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(raw.encode()).hexdigest()


def get_cached(
    job_description: str,
    cv_text: str,
    snapshot: Optional[dict],
    platform: str,
) -> Optional[dict]:
    key = _make_cache_key(job_description, cv_text, snapshot, platform)
    try:
        result = supabase.table("ai_cache") \
            .select("id, content_md, model_used, expires_at, hit_count") \
            .eq("cache_key", key) \
            .maybe_single() \
            .execute()

        if not result or not result.data:
            return None

        row = result.data
        expires_at = datetime.fromisoformat(row["expires_at"].replace("Z", "+00:00"))
        if expires_at < datetime.now(timezone.utc):
            supabase.table("ai_cache").delete().eq("id", row["id"]).execute()
            return None

        # Incrementa hit_count
        supabase.table("ai_cache") \
            .update({"hit_count": row["hit_count"] + 1}) \
            .eq("id", row["id"]) \
            .execute()

        print(f"[Cache] HIT — key={key[:16]}...")
        return {
            "cv_text":    row["content_md"],
            "model_used": row["model_used"],
            "from_cache": True,
        }
    except Exception as e:
        print(f"[Cache] Erro ao buscar: {e}")
        return None


def set_cache(
    user_id: str,
    job_description: str,
    cv_text: str,
    snapshot: Optional[dict],
    platform: str,
    content_md: str,
    model_used: str,
) -> None:
    key = _make_cache_key(job_description, cv_text, snapshot, platform)
    try:
        from datetime import timedelta
        expires = (datetime.now(timezone.utc) + timedelta(hours=CACHE_TTL_HOURS)).isoformat()
        supabase.table("ai_cache").upsert({
            "cache_key":  key,
            "user_id":    user_id,
            "content_md": content_md,
            "model_used": model_used,
            "hit_count":  0,
            "expires_at": expires,
        }, on_conflict="cache_key").execute()
        print(f"[Cache] SET — key={key[:16]}...")
    except Exception as e:
        print(f"[Cache] Erro ao salvar: {e}")
