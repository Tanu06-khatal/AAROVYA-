"""Shared psycopg connection pool. Migrations are applied externally by Flyway."""
from __future__ import annotations

from threading import Lock
from typing import TYPE_CHECKING

from .config import DATABASE_URL, DB_POOL_MAX_SIZE, DB_POOL_MIN_SIZE

if TYPE_CHECKING:
    from psycopg_pool import ConnectionPool

_pool = None
_pool_lock = Lock()


def get_pool() -> ConnectionPool:
    """Return the configured pool; never creates or migrates database tables."""
    global _pool
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not configured")
    try:
        from pgvector.psycopg import register_vector
        from psycopg_pool import ConnectionPool
    except ImportError as exc:
        raise RuntimeError("PostgreSQL dependencies are not installed") from exc
    if _pool is None:
        with _pool_lock:
            if _pool is None:
                pool = ConnectionPool(
                    conninfo=DATABASE_URL,
                    min_size=DB_POOL_MIN_SIZE,
                    max_size=DB_POOL_MAX_SIZE,
                    open=False,
                    timeout=5,
                    configure=register_vector,
                )
                pool.open(wait=True, timeout=5)
                _pool = pool
    return _pool


def close_pool() -> None:
    global _pool
    with _pool_lock:
        if _pool is not None:
            _pool.close()
            _pool = None


def database_ready() -> bool:
    try:
        with get_pool().connection(timeout=2) as connection:
            row = connection.execute("""
                SELECT
                    EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector'),
                    to_regclass('"aiArtifacts"') IS NOT NULL,
                    to_regclass('"knowledgeSources"') IS NOT NULL,
                    to_regclass('"aiChunks"') IS NOT NULL,
                    to_regclass('"aiMessages"') IS NOT NULL
            """).fetchone()
            return bool(row and all(row))
    except Exception:
        return False
