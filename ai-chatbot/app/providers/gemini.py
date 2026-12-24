"""Compatibility facade for existing prototype routes, backed by google-genai."""
from ..config import GEMINI_API_KEY, GEMINI_MODEL, GENERATION_PROVIDER
from .generation import (
    GenerationTemporaryError as GeminiTemporaryError,
    GenerationUnavailable as GeminiConnectionError,
    get_provider,
)


def check_connection() -> tuple[bool, str | None]:
    if GENERATION_PROVIDER == "mock":
        return True, None
    if not GEMINI_API_KEY:
        return False, "API key is not configured"
    try:
        from google import genai
        with genai.Client(api_key=GEMINI_API_KEY) as client:
            client.models.get(model=GEMINI_MODEL)
        return True, None
    except ImportError:
        return False, "google-genai is not installed"
    except Exception:
        return False, "Could not reach Gemini. Check API access and network configuration."


def answer(message: str, history: list[dict], evidence: list[dict]) -> str:
    # Preserve provider exceptions so legacy routes can return their labeled local fallback.
    return get_provider().generate(message, history, evidence)
