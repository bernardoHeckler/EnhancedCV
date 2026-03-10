"""
model_router.py — Roteamento inteligente de modelos Gemini

Modelos ativos na conta (Março/2026):
  gemini-2.5-flash      → RPD: 20 | Melhor raciocínio
  gemini-2.5-flash-lite → RPD: 20 | Mais rápido, mais leve

gemini-2.0-flash e gemini-2.0-flash-lite → NÃO usar (sem quota ativa)
"""

import logging
from enum import Enum
from dataclasses import dataclass
from typing import Optional

import google.generativeai as genai
from google.api_core.exceptions import ResourceExhausted

logger = logging.getLogger(__name__)


class GeminiModel(str, Enum):
    FLASH_25      = "gemini-2.5-flash"       # principal
    FLASH_LITE_25 = "gemini-2.5-flash-lite"  # fallback


class TaskType(str, Enum):
    CV_GENERATION     = "cv_generation"
    COMPATIBILITY     = "compatibility"
    PROFILE_SUGGEST   = "profile_suggest"
    LINKEDIN_ANALYSIS = "linkedin_analysis"


@dataclass
class ModelRoute:
    primary:     GeminiModel
    fallback:    GeminiModel
    description: str
    max_tokens:  int   = 4096
    temperature: float = 0.1


ROUTES: dict[TaskType, ModelRoute] = {
    TaskType.CV_GENERATION: ModelRoute(
        primary     = GeminiModel.FLASH_25,
        fallback    = GeminiModel.FLASH_LITE_25,
        description = "Geração de CV",
        max_tokens  = 8192,
        temperature = 0.2,
    ),
    TaskType.COMPATIBILITY: ModelRoute(
        primary     = GeminiModel.FLASH_25,
        fallback    = GeminiModel.FLASH_LITE_25,
        description = "Análise de compatibilidade",
        max_tokens  = 2048,
        temperature = 0.1,
    ),
    TaskType.PROFILE_SUGGEST: ModelRoute(
        primary     = GeminiModel.FLASH_25,
        fallback    = GeminiModel.FLASH_LITE_25,
        description = "Sugestões de perfil",
        max_tokens  = 2048,
        temperature = 0.2,
    ),
    TaskType.LINKEDIN_ANALYSIS: ModelRoute(
        primary     = GeminiModel.FLASH_LITE_25,
        fallback    = GeminiModel.FLASH_25,
        description = "Análise LinkedIn",
        max_tokens  = 2048,
        temperature = 0.2,
    ),
}


MODEL_LABELS: dict[GeminiModel, str] = {
    GeminiModel.FLASH_25:      "Gemini 2.5 Flash",
    GeminiModel.FLASH_LITE_25: "Gemini 2.5 Flash Lite",
}


@dataclass
class ModelResult:
    text:          str
    model_used:    str
    model_id:      str
    used_fallback: bool


def call_with_routing(
    task:        TaskType,
    prompt:      str,
    *,
    max_tokens:  Optional[int]   = None,
    temperature: Optional[float] = None,
) -> ModelResult:
    route = ROUTES[task]
    tok   = max_tokens  or route.max_tokens
    temp  = temperature or route.temperature

    gen_config = genai.types.GenerationConfig(
        temperature       = temp,
        max_output_tokens = tok,
    )

    def _call(model_id: str) -> str:
        m = genai.GenerativeModel(model_id)
        r = m.generate_content(prompt, generation_config=gen_config)
        return r.text

    # Tentativa principal
    try:
        text = _call(route.primary.value)
        return ModelResult(
            text          = text,
            model_used    = MODEL_LABELS.get(route.primary, route.primary.value),
            model_id      = route.primary.value,
            used_fallback = False,
        )
    except Exception as e:
        is_quota = (
            "429" in str(e)
            or "quota" in str(e).lower()
            or "rate" in str(e).lower()
            or isinstance(e, ResourceExhausted)
        )
        if not is_quota:
            raise

        logger.warning(
            f"[ModelRouter] Quota/rate limit: {route.primary.value} "
            f"(tarefa: {task.value}) → fallback: {route.fallback.value}"
        )

    # Fallback
    try:
        text = _call(route.fallback.value)
        return ModelResult(
            text          = text,
            model_used    = MODEL_LABELS.get(route.fallback, route.fallback.value),
            model_id      = route.fallback.value,
            used_fallback = True,
        )
    except Exception as e:
        logger.error(f"[ModelRouter] Fallback também falhou: {e}")
        raise RuntimeError(
            f"Todos os modelos para '{task.value}' falharam. "
            f"Tente novamente em alguns minutos."
        ) from e
