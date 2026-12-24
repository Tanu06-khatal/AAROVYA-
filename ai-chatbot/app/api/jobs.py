"""Member 3 job handoff endpoints; production persistence is intentionally delegated."""
from fastapi import APIRouter, Depends, HTTPException, status

from .auth import require_internal_service
from ..config import settings
from ..safety import authorize_manifest
from ..schemas.internal import DecimalId, JobAccepted, JobCancelResponse, JobRequest, JobStatus
from ..services.internal_jobs import (
    JobConflict,
    JobNotFound,
    development_job_adapter,
)

router = APIRouter(prefix="/internal/v1/jobs", tags=["internal-ai"])


def _development_adapter_only() -> None:
    if settings.environment == "production":
        raise HTTPException(
            status_code=503,
            detail={"code": "JOB_OWNER_NOT_INTEGRATED", "message": "Durable job persistence is pending Backend Member 3 integration.", "retryable": True},
        )


@router.post("", response_model=JobAccepted, status_code=status.HTTP_202_ACCEPTED, dependencies=[Depends(require_internal_service)])
def submit_job(request: JobRequest) -> JobAccepted:
    _development_adapter_only()
    authorize_manifest(request.sourceManifest, request_id=request.sourceManifest.requestId, job_id=request.jobId)
    try:
        result = development_job_adapter.submit(request.model_dump(mode="json", by_alias=True))
    except JobConflict as exc:
        raise HTTPException(status_code=409, detail={"code": "JOB_PAYLOAD_CONFLICT", "message": "jobId was already used with a different request.", "retryable": False}) from exc
    return JobAccepted(**result)


@router.get("/{job_id}", response_model=JobStatus, dependencies=[Depends(require_internal_service)])
def get_job(job_id: DecimalId) -> JobStatus:
    _development_adapter_only()
    try:
        result = development_job_adapter.get(job_id)
    except JobNotFound as exc:
        raise HTTPException(status_code=404, detail={"code": "JOB_NOT_FOUND", "message": "The job was not found.", "retryable": False}) from exc
    return JobStatus(jobId=job_id, **result)


@router.post("/{job_id}/cancel", response_model=JobCancelResponse, status_code=status.HTTP_202_ACCEPTED, dependencies=[Depends(require_internal_service)])
def cancel_job(job_id: DecimalId) -> JobCancelResponse:
    _development_adapter_only()
    try:
        result = development_job_adapter.cancel(job_id)
    except JobNotFound as exc:
        raise HTTPException(status_code=404, detail={"code": "JOB_NOT_FOUND", "message": "The job was not found.", "retryable": False}) from exc
    except JobConflict as exc:
        raise HTTPException(status_code=409, detail={"code": "JOB_STATE_CONFLICT", "message": "A terminal job cannot be cancelled.", "retryable": False}) from exc
    return JobCancelResponse(**result)
