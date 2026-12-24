from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from .auth import require_internal_service
from ..database import database_ready
from ..providers.embeddings import embedding_health

router = APIRouter(prefix="/internal/v1", tags=["internal-ai"])


@router.get("/health", dependencies=[Depends(require_internal_service)])
def internal_health():
    database = database_ready()
    embedding = embedding_health()
    ready = database and bool(embedding["ready"])
    body = {
        "status": "ready" if ready else "not_ready",
        "database": "ready" if database else "unavailable",
        "embedding": embedding,
    }
    return JSONResponse(status_code=200 if ready else 503, content=body)
