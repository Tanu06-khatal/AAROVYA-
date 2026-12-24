"""Authenticated internal source-grounded chat endpoint."""
from fastapi import APIRouter, Depends

from .auth import require_internal_service
from ..schemas.internal import ChatRequest, ChatResponse
from ..services.internal_chat import chat as run_internal_chat

router = APIRouter(prefix="/internal/v1", tags=["internal-ai"])


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(require_internal_service)])
def internal_chat(request: ChatRequest) -> ChatResponse:
    return run_internal_chat(request)
