from __future__ import annotations

import base64
import hashlib
import hmac
import json
from datetime import datetime, timedelta, timezone
from typing import Protocol

from fastapi import HTTPException

from ..config import INTERNAL_SERVICE_AUDIENCE, MANIFEST_SIGNING_SECRET
from ..schemas.internal import GatewaySourceManifest, InternalManifest


class AuthorizationDenied(Exception):
    """The owner backend no longer authorizes one or more requested sources."""


class AuthorizationUnavailable(Exception):
    """The owner backend authorization check could not be completed."""


class OwnerAuthorizationPort(Protocol):
    def reauthorize(
        self,
        manifest: InternalManifest,
        *,
        request_id: str,
        job_id: str | None,
    ) -> None: ...


class _UnconfiguredOwnerAuthorization:
    def reauthorize(
        self,
        manifest: InternalManifest,
        *,
        request_id: str,
        job_id: str | None,
    ) -> None:
        raise AuthorizationUnavailable("Owner authorization integration is not configured")


owner_authorization: OwnerAuthorizationPort = _UnconfiguredOwnerAuthorization()


def manifest_signature_payload(manifest: InternalManifest) -> bytes:
    if isinstance(manifest, GatewaySourceManifest):
        parts = [manifest.audience, manifest.binding, manifest.patientId, manifest.requestId, manifest.expiresAt]
        parts.extend(f"{item.recordVersionId}:{item.reference}" for item in manifest.fileReferences)
        return "\n".join(parts).encode("utf-8")
    values = manifest.model_dump(mode="json", exclude={"signature"}, by_alias=True)
    return json.dumps(values, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def sign_manifest(manifest: InternalManifest) -> str:
    if not MANIFEST_SIGNING_SECRET:
        raise RuntimeError("MANIFEST_SIGNING_SECRET is not configured")
    digest = hmac.new(MANIFEST_SIGNING_SECRET.encode("utf-8"), manifest_signature_payload(manifest), hashlib.sha256)
    if isinstance(manifest, GatewaySourceManifest):
        return base64.urlsafe_b64encode(digest.digest()).rstrip(b"=").decode("ascii")
    return digest.hexdigest()


def validate_manifest(manifest: InternalManifest, *, request_id: str, job_id: str | None = None) -> list[int]:
    minimum_key_bytes = 32 if isinstance(manifest, GatewaySourceManifest) else 1
    if len(MANIFEST_SIGNING_SECRET.encode("utf-8")) < minimum_key_bytes:
        raise HTTPException(status_code=503, detail={"code": "MANIFEST_VALIDATION_NOT_CONFIGURED", "message": "Source authorization validation is unavailable."})
    if manifest.audience != INTERNAL_SERVICE_AUDIENCE:
        raise HTTPException(status_code=403, detail={"code": "MANIFEST_AUDIENCE_INVALID", "message": "The source manifest audience is invalid."})
    expected_signature = sign_manifest(manifest)
    if not hmac.compare_digest(manifest.signature, expected_signature):
        raise HTTPException(status_code=403, detail={"code": "MANIFEST_SIGNATURE_INVALID", "message": "The source manifest signature is invalid."})
    try:
        expires_at = datetime.fromisoformat(manifest.expiresAt.replace("Z", "+00:00"))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail={"code": "MANIFEST_EXPIRY_INVALID", "message": "The source manifest expiry is invalid."}) from exc
    if expires_at.tzinfo is None:
        raise HTTPException(status_code=422, detail={"code": "MANIFEST_EXPIRY_INVALID", "message": "The source manifest expiry must include a timezone."})
    now = datetime.now(timezone.utc)
    max_lifetime = timedelta(minutes=5 if isinstance(manifest, GatewaySourceManifest) else 10)
    if expires_at <= now or expires_at > now + max_lifetime:
        raise HTTPException(status_code=403, detail={"code": "MANIFEST_EXPIRED_OR_TOO_LONG", "message": "The source manifest is expired or exceeds the allowed lifetime."})
    if manifest.requestId != request_id:
        raise HTTPException(status_code=403, detail={"code": "MANIFEST_REQUEST_MISMATCH", "message": "The source manifest is not tied to this request."})
    manifest_job = manifest.binding.removeprefix("JOB:") if isinstance(manifest, GatewaySourceManifest) else manifest.jobId
    if job_id is not None and manifest_job != job_id:
        raise HTTPException(status_code=403, detail={"code": "MANIFEST_JOB_MISMATCH", "message": "The source manifest is not tied to this job."})
    return [int(value) for value in manifest.recordVersionIds]


def authorize_manifest(
    manifest: InternalManifest,
    *,
    request_id: str,
    job_id: str | None = None,
) -> list[int]:
    """Verify the signed snapshot and require a live owner-backend authorization check."""
    allowed_ids = validate_manifest(manifest, request_id=request_id, job_id=job_id)
    try:
        owner_authorization.reauthorize(
            manifest,
            request_id=request_id,
            job_id=job_id,
        )
    except AuthorizationDenied as exc:
        raise HTTPException(
            status_code=403,
            detail={"code": "SOURCE_AUTHORIZATION_REVOKED", "message": "The source authorization is no longer valid."},
        ) from exc
    except AuthorizationUnavailable as exc:
        raise HTTPException(
            status_code=503,
            detail={"code": "SOURCE_AUTHORIZATION_UNAVAILABLE", "message": "Current source authorization could not be verified.", "retryable": True},
        ) from exc
    return allowed_ids
