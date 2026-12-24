"""Internal index lifecycle operations called by the owner backend."""
from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends

from .auth import require_internal_service
from ..schemas.internal import IndexInvalidateRequest, IndexInvalidateResponse
from ..services.rag import invalidate_indexes

router = APIRouter(prefix="/internal/v1/indexes", tags=["internal-ai"])


@router.post(
    "/invalidate",
    response_model=IndexInvalidateResponse,
    status_code=202,
    dependencies=[Depends(require_internal_service)],
)
def invalidate(request: IndexInvalidateRequest) -> IndexInvalidateResponse:
    # The sourceVersionIds-to-owner-ID mapping must be agreed with Backend Member 3.
    invalidate_indexes(record_version_ids=[int(value) for value in request.sourceVersionIds])
    return IndexInvalidateResponse(
        operationId=str(uuid.uuid4()),
        status="COMPLETED",
        requestId=request.requestId,
    )
