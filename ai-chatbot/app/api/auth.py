import secrets

from fastapi import Header, HTTPException

from ..config import INTERNAL_SERVICE_SECRET


def require_internal_service(authorization: str | None = Header(default=None)) -> None:
    if not INTERNAL_SERVICE_SECRET:
        raise HTTPException(status_code=503, detail={"code": "SERVICE_AUTH_NOT_CONFIGURED", "message": "Internal service authentication is not configured."})
    if not authorization:
        raise HTTPException(status_code=401, detail={"code": "SERVICE_AUTH_REQUIRED", "message": "Internal service credentials are required."})
    scheme, separator, credential = authorization.partition(" ")
    if not separator or scheme.lower() != "bearer" or not credential:
        raise HTTPException(status_code=401, detail={"code": "SERVICE_AUTH_REQUIRED", "message": "Internal service credentials are required."})
    if not secrets.compare_digest(credential, INTERNAL_SERVICE_SECRET):
        raise HTTPException(status_code=403, detail={"code": "SERVICE_AUTH_INVALID", "message": "Internal service credentials are invalid."})
