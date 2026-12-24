"""Environment-backed settings with explicit development and test profiles."""
from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[1]
ENVIRONMENT = os.getenv("AAROVYA_ENV", "development").strip().lower()
if ENVIRONMENT not in {"development", "test", "production"}:
    raise ValueError("AAROVYA_ENV must be development, test, or production")

if ENVIRONMENT == "test":
    load_dotenv(PROJECT_ROOT / ".env.test", override=True)
elif ENVIRONMENT == "development":
    load_dotenv(PROJECT_ROOT / ".env", override=False)


def _integer(name: str, default: int, minimum: int = 1) -> int:
    try:
        return max(minimum, int(os.getenv(name, str(default))))
    except ValueError as exc:
        raise ValueError(f"{name} must be an integer") from exc


@dataclass(frozen=True)
class Settings:
    environment: str
    data_dir: Path
    gemini_api_key: str
    gemini_model: str
    gemini_base_url: str
    gemini_ocr_enabled: bool
    rag_embedding_provider: str
    max_upload_bytes: int
    database_url: str
    db_pool_min_size: int
    db_pool_max_size: int
    internal_service_secret: str
    embedding_model: str
    tesseract_path: str
    tesseract_languages: str
    max_pdf_pages: int
    max_image_pixels: int
    ocr_timeout_seconds: int
    generation_provider: str
    manifest_signing_secret: str
    internal_service_audience: str
    host: str
    port: int
    log_level: str
    cors_origins: tuple[str, ...]

    @property
    def upload_dir(self) -> Path:
        return self.data_dir / "uploads"

    @property
    def sample_dir(self) -> Path:
        sample_value = Path(os.getenv("AAROVYA_SAMPLE_DIR", str(PROJECT_ROOT / "data" / "samples")))
        if not sample_value.is_absolute():
            sample_value = PROJECT_ROOT / sample_value
        return sample_value.resolve()


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    data_default = PROJECT_ROOT / "data"
    data_value = Path(os.getenv("AAROVYA_DATA_DIR", str(data_default)))
    if not data_value.is_absolute():
        data_value = PROJECT_ROOT / data_value
    cors = os.getenv(
        "CORS_ORIGINS",
        "http://127.0.0.1:5173,http://localhost:5173",
    )
    return Settings(
        environment=ENVIRONMENT,
        data_dir=data_value.resolve(),
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip(),
        gemini_base_url=os.getenv("GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta").rstrip("/"),
        gemini_ocr_enabled=os.getenv("GEMINI_OCR_ENABLED", "false").lower() == "true",
        rag_embedding_provider=os.getenv("RAG_EMBEDDING_PROVIDER", "sentence-transformers").strip().lower(),
        max_upload_bytes=_integer("MAX_UPLOAD_MB", 20) * 1024 * 1024,
        database_url=os.getenv("DATABASE_URL", "").strip(),
        db_pool_min_size=_integer("DB_POOL_MIN_SIZE", 1),
        db_pool_max_size=_integer("DB_POOL_MAX_SIZE", 10),
        internal_service_secret=os.getenv("INTERNAL_SERVICE_SECRET", "").strip(),
        embedding_model=os.getenv("EMBEDDING_MODEL", "intfloat/multilingual-e5-small").strip(),
        tesseract_path=os.getenv("TESSERACT_PATH", "").strip(),
        tesseract_languages=os.getenv("TESSERACT_LANGUAGES", "eng+hin+mar").strip(),
        max_pdf_pages=_integer("MAX_PDF_PAGES", 50),
        max_image_pixels=_integer("MAX_IMAGE_PIXELS", 20_000_000),
        ocr_timeout_seconds=_integer("OCR_TIMEOUT_SECONDS", 30),
        generation_provider=os.getenv("GENERATION_PROVIDER", "mock").strip().lower(),
        manifest_signing_secret=os.getenv("MANIFEST_SIGNING_SECRET", "").strip(),
        internal_service_audience=os.getenv("INTERNAL_SERVICE_AUDIENCE", "aarovya-ai-service").strip(),
        host=os.getenv("HOST", "127.0.0.1").strip(),
        port=_integer("PORT", 8000),
        log_level=os.getenv("LOG_LEVEL", "INFO").upper(),
        cors_origins=tuple(origin.strip() for origin in cors.split(",") if origin.strip()),
    )


settings = get_settings()

# Compatibility exports retained for the existing prototype modules and tests.
DATA_DIR = settings.data_dir
UPLOAD_DIR = settings.upload_dir
SAMPLE_DIR = settings.sample_dir
GEMINI_API_KEY = settings.gemini_api_key
GEMINI_MODEL = settings.gemini_model
GEMINI_BASE_URL = settings.gemini_base_url
GEMINI_OCR_ENABLED = settings.gemini_ocr_enabled
RAG_EMBEDDING_PROVIDER = settings.rag_embedding_provider
MAX_UPLOAD_BYTES = settings.max_upload_bytes
DATABASE_URL = settings.database_url
DB_POOL_MIN_SIZE = settings.db_pool_min_size
DB_POOL_MAX_SIZE = max(settings.db_pool_min_size, settings.db_pool_max_size)
INTERNAL_SERVICE_SECRET = settings.internal_service_secret
EMBEDDING_MODEL = settings.embedding_model
TESSERACT_PATH = settings.tesseract_path
TESSERACT_LANGUAGES = settings.tesseract_languages
MAX_PDF_PAGES = settings.max_pdf_pages
MAX_IMAGE_PIXELS = settings.max_image_pixels
OCR_TIMEOUT_SECONDS = settings.ocr_timeout_seconds
GENERATION_PROVIDER = settings.generation_provider
MANIFEST_SIGNING_SECRET = settings.manifest_signing_secret
INTERNAL_SERVICE_AUDIENCE = settings.internal_service_audience
