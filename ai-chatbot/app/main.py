"""FastAPI application factory and lifecycle hooks."""
from __future__ import annotations

import logging
import re
import time
import uuid
from contextlib import asynccontextmanager
from contextvars import ContextVar

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .api.health import router as internal_health_router
from .api.chat import router as internal_chat_router
from .api.indexes import router as index_router
from .api.jobs import router as internal_jobs_router
from .api.routes.prototype import router as prototype_router
from .config import settings
from .database import close_pool, database_ready
from .logging_config import configure_logging
from .providers.embeddings import embedding_health
from .services.chat import route_question

request_id_context: ContextVar[str] = ContextVar("request_id", default="-")
logger = logging.getLogger("aarovya.request")


@asynccontextmanager
async def lifespan(_: FastAPI):
    configure_logging()
    logger.info("Application startup", extra={"environment": settings.environment})
    yield
    close_pool()
    logger.info("Application shutdown")


app = FastAPI(
    title="AAROVYA AI Service",
    version="1.2.0",
    description="Local AAROVYA AI prototype API. Use synthetic records only.",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)


def include_local_prototype_routes(application: FastAPI) -> None:
    if settings.environment != "production":
        application.include_router(prototype_router)


app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Request-ID"],
)


@app.middleware("http")
async def request_logging(request: Request, call_next):
    supplied_id = request.headers.get("X-Request-ID", "")[:100]
    request_id = supplied_id if re.fullmatch(r"[A-Za-z0-9._-]{1,100}", supplied_id) else str(uuid.uuid4())
    token = request_id_context.set(request_id)
    started = time.perf_counter()
    try:
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        logger.info(
            "HTTP request completed",
            extra={
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": round((time.perf_counter() - started) * 1000, 2),
            },
        )
        return response
    except Exception as exc:
        logger.error(
            "Unhandled application error",
            extra={"request_id": request_id, "method": request.method, "path": request.url.path, "error_type": type(exc).__name__},
        )
        internal = request.url.path.startswith("/internal/v1/")
        payload = {"error": {
            "code": "INTERNAL_ERROR", "message": "An unexpected error occurred.",
            "requestId": request_id, "retryable": True,
        }} if internal else {"detail": {
            "code": "INTERNAL_ERROR", "message": "An unexpected error occurred.", "requestId": request_id,
        }}
        return JSONResponse(
            status_code=500,
            headers={"X-Request-ID": request_id},
            content=payload,
        )
    finally:
        request_id_context.reset(token)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, __: RequestValidationError):
    if request.url.path.startswith("/internal/v1/"):
        return JSONResponse(status_code=422, content={"error": {
            "code": "VALIDATION_ERROR", "message": "The request does not match the internal API contract.",
            "requestId": request_id_context.get(), "retryable": False,
        }})
    return JSONResponse(status_code=422, content={"detail": "Invalid request"})


@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException):
    if request.url.path.startswith("/internal/v1/"):
        detail = exc.detail if isinstance(exc.detail, dict) else {}
        return JSONResponse(
            status_code=exc.status_code,
            headers=exc.headers,
            content={"error": {
                "code": str(detail.get("code", "INTERNAL_REQUEST_ERROR")),
                "message": str(detail.get("message", "The internal request could not be completed.")),
                "requestId": request_id_context.get(),
                "retryable": bool(detail.get("retryable", exc.status_code in {429, 503})),
            }},
        )
    return JSONResponse(status_code=exc.status_code, headers=exc.headers, content={"detail": exc.detail})


@app.exception_handler(Exception)
async def unexpected_error_handler(request: Request, exc: Exception):
    request_id = request_id_context.get()
    logger.error(
        "Unhandled application error",
        extra={"request_id": request_id, "method": request.method, "path": request.url.path, "error_type": type(exc).__name__},
    )
    internal = request.url.path.startswith("/internal/v1/")
    error = {"code": "INTERNAL_ERROR", "message": "An unexpected error occurred.", "requestId": request_id, "retryable": True}
    return JSONResponse(status_code=500, content={"error": error} if internal else {"detail": error})


@app.get("/health/live", tags=["health"])
def liveness():
    return {"status": "alive"}


@app.get("/health/ready", tags=["health"])
def readiness():
    database = database_ready()
    embedding = embedding_health()
    ready = database and bool(embedding["ready"])
    body = {
        "status": "ready" if ready else "not_ready",
        "database": "ready" if database else "unavailable",
        "embedding": embedding,
    }
    return JSONResponse(status_code=200 if ready else 503, content=body)


include_local_prototype_routes(app)
app.include_router(internal_health_router)
app.include_router(index_router)
app.include_router(internal_jobs_router)
app.include_router(internal_chat_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.host, port=settings.port, reload=settings.environment == "development")
