"""Parameterized repositories for the four AI-owned PostgreSQL tables.

These functions assume Flyway has applied the production migrations. They never
create tables. Each public write uses one pooled connection transaction; a
failed batch is rolled back as a unit by psycopg's connection context manager.
"""
from __future__ import annotations

import math
from typing import Any, Sequence

from pgvector import Vector
from psycopg.types.json import Jsonb

from ..database import get_pool

AUTHORIZED_SEARCH_SQL = '''
    SELECT c.chunk_id, c.record_version_id, c.source_id, c.page_number,
           c.chunk_text, c.embedding_model,
           1 - (c.embedding <=> %s) AS similarity,
           k.source_version, k.review_status
    FROM "aiChunks" AS c
    LEFT JOIN "knowledgeSources" AS k ON k.source_id = c.source_id
    WHERE (
        (c.record_version_id IS NOT NULL AND c.record_version_id = ANY(%s::bigint[]))
        OR (c.source_id IS NOT NULL AND k.review_status = 'APPROVED')
    )
    ORDER BY c.embedding <=> %s
    LIMIT %s
'''


def _row_dict(cursor, row) -> dict[str, Any] | None:
    return dict(zip((column.name for column in cursor.description), row)) if row is not None else None


def insert_artifact(
    *, job_id: int, artifact_type: str, content: dict[str, Any],
    model_version: str, language: str, review_status: str = "UNREVIEWED",
) -> int:
    query = '''
        INSERT INTO "aiArtifacts"
            (job_id, artifact_type, content, model_version, language, review_status)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING artifact_id
    '''
    with get_pool().connection() as connection:
        row = connection.execute(query, (job_id, artifact_type, Jsonb(content), model_version, language, review_status)).fetchone()
    return int(row[0])


def insert_artifacts(*, job_id: int, artifacts: Sequence[dict[str, Any]]) -> list[int]:
    """Insert one processing run's artifacts atomically and idempotently per job."""
    artifact_types = [artifact["artifact_type"] for artifact in artifacts]
    if not artifacts or len(set(artifact_types)) != len(artifact_types):
        raise ValueError("A job must supply a non-empty set of unique artifact types")
    query = '''INSERT INTO "aiArtifacts"
                   (job_id, artifact_type, content, model_version, language, review_status)
               VALUES (%s, %s, %s, %s, %s, %s) RETURNING artifact_id'''
    identifiers: list[int] = []
    with get_pool().connection() as connection:
        # Serialize retries for this job without adding schema objects or tables.
        connection.execute("SELECT pg_advisory_xact_lock(%s)", (int(job_id),))
        existing = connection.execute(
            '''SELECT artifact_id, artifact_type FROM "aiArtifacts"
               WHERE job_id = %s ORDER BY created_at, artifact_id''',
            (job_id,),
        ).fetchall()
        if existing:
            existing_by_type = {artifact_type: int(artifact_id) for artifact_id, artifact_type in existing}
            if len(existing_by_type) != len(existing) or set(existing_by_type) != set(artifact_types):
                raise RuntimeError("The job already has a different artifact set")
            return [existing_by_type[artifact_type] for artifact_type in artifact_types]
        for artifact in artifacts:
            row = connection.execute(
                query,
                (
                    job_id,
                    artifact["artifact_type"],
                    Jsonb(artifact["content"]),
                    artifact["model_version"],
                    artifact["language"],
                    artifact.get("review_status", "UNREVIEWED"),
                ),
            ).fetchone()
            identifiers.append(int(row[0]))
    return identifiers


def get_artifact(artifact_id: int) -> dict[str, Any] | None:
    query = '''SELECT artifact_id, job_id, artifact_type, content, model_version,
                      language, review_status, created_at
               FROM "aiArtifacts" WHERE artifact_id = %s'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (artifact_id,))
        return _row_dict(cursor, cursor.fetchone())


def update_artifact_review_status(artifact_id: int, review_status: str) -> bool:
    query = '''UPDATE "aiArtifacts" SET review_status = %s
               WHERE artifact_id = %s RETURNING artifact_id'''
    with get_pool().connection() as connection:
        return connection.execute(query, (review_status, artifact_id)).fetchone() is not None


def delete_artifact(artifact_id: int) -> bool:
    with get_pool().connection() as connection:
        return connection.execute('DELETE FROM "aiArtifacts" WHERE artifact_id = %s RETURNING artifact_id', (artifact_id,)).fetchone() is not None


def insert_knowledge_source(
    *, title: str, source_url: str, source_version: str, content: str,
    reviewed_by: int, review_status: str,
) -> int:
    query = '''
        INSERT INTO "knowledgeSources"
            (title, source_url, source_version, content, reviewed_by, review_status)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING source_id
    '''
    with get_pool().connection() as connection:
        row = connection.execute(query, (title, source_url, source_version, content, reviewed_by, review_status)).fetchone()
    return int(row[0])


def get_knowledge_source(source_id: int) -> dict[str, Any] | None:
    query = '''SELECT source_id, title, source_url, source_version, content,
                      reviewed_by, review_status, created_at
               FROM "knowledgeSources" WHERE source_id = %s'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (source_id,))
        return _row_dict(cursor, cursor.fetchone())


def get_approved_knowledge_content(*, source_id: int, source_version: str) -> str:
    query = """SELECT content FROM \"knowledgeSources\"
               WHERE source_id = %s AND source_version = %s AND review_status = 'APPROVED'"""
    with get_pool().connection() as connection:
        row = connection.execute(query, (source_id, source_version)).fetchone()
    if row is None:
        raise PermissionError("Approved knowledge source version was not found")
    return str(row[0])


def list_knowledge_sources(*, review_status: str | None = None) -> list[dict[str, Any]]:
    query = '''SELECT source_id, title, source_url, source_version, content,
                      reviewed_by, review_status, created_at
               FROM "knowledgeSources"
               WHERE (%s::varchar IS NULL OR review_status = %s)
               ORDER BY created_at DESC, source_id DESC'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (review_status, review_status))
        return [_row_dict(cursor, row) for row in cursor.fetchall()]


def set_knowledge_source_review_status(source_id: int, review_status: str) -> bool:
    """Approve or withdraw a version; source content and version stay immutable."""
    query = '''UPDATE "knowledgeSources" SET review_status = %s
               WHERE source_id = %s RETURNING source_id'''
    with get_pool().connection() as connection:
        return connection.execute(query, (review_status, source_id)).fetchone() is not None


def delete_knowledge_source(source_id: int) -> bool:
    """Delete only when no chunks reference it; normal retirement is withdrawal."""
    with get_pool().connection() as connection:
        return connection.execute('DELETE FROM "knowledgeSources" WHERE source_id = %s RETURNING source_id', (source_id,)).fetchone() is not None


def insert_chunks(
    *, chunks: Sequence[dict[str, Any]], embedding_model: str,
    record_version_id: int | None = None, source_id: int | None = None,
    authorized_record_version_ids: Sequence[int] = (),
) -> list[int]:
    """Compatibility entry point; production writes always use the atomic scoped path."""
    return replace_chunks(
        chunks=chunks,
        embedding_model=embedding_model,
        record_version_id=record_version_id,
        source_id=source_id,
        authorized_record_version_ids=authorized_record_version_ids,
    )


def replace_chunks(
    *, chunks: Sequence[dict[str, Any]], embedding_model: str,
    record_version_id: int | None = None, source_id: int | None = None,
    expected_source_version: str | None = None,
    authorized_record_version_ids: Sequence[int] = (),
) -> list[int]:
    """Atomically replace one authorized record/source version's chunk index."""
    if (record_version_id is None) == (source_id is None):
        raise ValueError("Exactly one of record_version_id or source_id is required")
    if record_version_id is not None and int(record_version_id) not in {int(value) for value in authorized_record_version_ids}:
        raise PermissionError("Record version is outside the authorized source manifest")
    owner_column = "record_version_id" if record_version_id is not None else "source_id"
    owner_id = record_version_id if record_version_id is not None else source_id
    for item in chunks:
        vector = [float(value) for value in item["embedding"]]
        if len(vector) != 384:
            raise ValueError("Embedding must contain exactly 384 dimensions")
        if not all(math.isfinite(value) for value in vector):
            raise ValueError("Embedding vector must contain only finite values")
        norm = math.sqrt(sum(value * value for value in vector))
        if not math.isclose(norm, 1.0, rel_tol=0.02, abs_tol=0.02):
            raise ValueError("Embedding vector must be normalized")

    identifiers: list[int] = []
    with get_pool().connection() as connection:
        if source_id is not None:
            source = connection.execute(
                '''SELECT source_version, review_status FROM "knowledgeSources"
                   WHERE source_id = %s FOR SHARE''',
                (source_id,),
            ).fetchone()
            if source is None:
                raise LookupError("Knowledge source version was not found")
            if source[1] != "APPROVED":
                raise PermissionError("Only approved knowledge source versions may be indexed")
            if expected_source_version is not None and source[0] != expected_source_version:
                raise ValueError("Knowledge source version does not match the requested version")

        connection.execute(
            f'DELETE FROM "aiChunks" WHERE {owner_column} = %s',
            (owner_id,),
        )
        query = f'''INSERT INTO "aiChunks"
                       ({owner_column}, chunk_text, chunk_number, page_number, embedding, embedding_model)
                    VALUES (%s, %s, %s, %s, %s, %s) RETURNING chunk_id'''
        for item in chunks:
            row = connection.execute(
                query,
                (
                    owner_id, item["text"], int(item["chunk_number"]), item.get("page_number"),
                    Vector(item["embedding"]), embedding_model,
                ),
            ).fetchone()
            identifiers.append(int(row[0]))
    return identifiers


def invalidate_chunk_indexes(
    *, record_version_ids: Sequence[int] = (), source_ids: Sequence[int] = (),
) -> int:
    """Remove only derived chunk rows; original record/source content is untouched."""
    removed = 0
    with get_pool().connection() as connection:
        if record_version_ids:
            cursor = connection.execute(
                'DELETE FROM "aiChunks" WHERE record_version_id = ANY(%s::bigint[])',
                ([int(value) for value in record_version_ids],),
            )
            removed += cursor.rowcount
        if source_ids:
            cursor = connection.execute(
                'DELETE FROM "aiChunks" WHERE source_id = ANY(%s::bigint[])',
                ([int(value) for value in source_ids],),
            )
            removed += cursor.rowcount
    return removed


def get_chunk(chunk_id: int) -> dict[str, Any] | None:
    query = '''SELECT chunk_id, record_version_id, source_id, chunk_text,
                      chunk_number, page_number, embedding, embedding_model, created_at
               FROM "aiChunks" WHERE chunk_id = %s'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (chunk_id,))
        return _row_dict(cursor, cursor.fetchone())


def delete_chunk(chunk_id: int) -> bool:
    with get_pool().connection() as connection:
        return connection.execute('DELETE FROM "aiChunks" WHERE chunk_id = %s RETURNING chunk_id', (chunk_id,)).fetchone() is not None


def delete_chunks_for_source(source_id: int) -> int:
    with get_pool().connection() as connection:
        row = connection.execute('DELETE FROM "aiChunks" WHERE source_id = %s RETURNING chunk_id', (source_id,)).fetchall()
    return len(row)


def delete_chunks_for_record_version(record_version_id: int) -> int:
    with get_pool().connection() as connection:
        row = connection.execute('DELETE FROM "aiChunks" WHERE record_version_id = %s RETURNING chunk_id', (record_version_id,)).fetchall()
    return len(row)


def search_authorized_chunks(
    *, query_embedding: Sequence[float], record_version_ids: Sequence[int], limit: int = 5,
) -> list[dict[str, Any]]:
    """Retrieve only manifest-authorized records and currently approved sources."""
    if len(query_embedding) != 384:
        raise ValueError("Query embedding must contain exactly 384 dimensions")
    query_values = [float(value) for value in query_embedding]
    if not all(math.isfinite(value) for value in query_values):
        raise ValueError("Query embedding must contain only finite values")
    if not math.isclose(math.sqrt(sum(value * value for value in query_values)), 1.0, rel_tol=0.02, abs_tol=0.02):
        raise ValueError("Query embedding must be normalized")
    authorized_ids = [int(value) for value in record_version_ids]
    bounded_limit = min(max(int(limit), 1), 5)
    vector = Vector(query_values)
    with get_pool().connection() as connection:
        rows = connection.execute(AUTHORIZED_SEARCH_SQL, (vector, authorized_ids, vector, bounded_limit)).fetchall()
    return [
        {
            "chunkId": str(row[0]), "recordVersionId": str(row[1]) if row[1] is not None else None,
            "sourceId": str(row[2]) if row[2] is not None else None, "pageNumber": row[3],
            "text": row[4], "embeddingModel": row[5], "similarity": float(row[6]),
            "sourceVersion": row[7],
        }
        for row in rows
    ]


def active_chunk_ids(chunk_ids: Sequence[int]) -> set[int]:
    """Return still-indexed chunks whose knowledge source remains approved."""
    requested_ids = sorted({int(value) for value in chunk_ids})
    if not requested_ids:
        return set()
    query = '''
        SELECT c.chunk_id
        FROM "aiChunks" AS c
        LEFT JOIN "knowledgeSources" AS k ON k.source_id = c.source_id
        WHERE c.chunk_id = ANY(%s::bigint[])
          AND (
              c.record_version_id IS NOT NULL
              OR (c.source_id IS NOT NULL AND k.review_status = 'APPROVED')
          )
    '''
    with get_pool().connection() as connection:
        rows = connection.execute(query, (requested_ids,)).fetchall()
    return {int(row[0]) for row in rows}


def insert_message(
    *, conversation_id: int, sender_type: str, message: str,
    citations: list[dict[str, Any]] | None = None, model_version: str | None = None,
    dependencies: list[dict[str, Any]] | None = None,
) -> int:
    query = '''INSERT INTO "aiMessages"
                   (conversation_id, sender_type, message, citations, model_version)
               VALUES (%s, %s, %s, %s, %s) RETURNING message_id'''
    with get_pool().connection() as connection:
        citation_data = None
        if citations is not None or dependencies is not None:
            citation_data = Jsonb({"citations": citations or [], "dependencies": dependencies or []})
        row = connection.execute(query, (conversation_id, sender_type, message, citation_data, model_version)).fetchone()
    return int(row[0])


def get_message(message_id: int) -> dict[str, Any] | None:
    query = '''SELECT message_id, conversation_id, sender_type, message, citations,
                      model_version, created_at
               FROM "aiMessages" WHERE message_id = %s'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (message_id,))
        return _row_dict(cursor, cursor.fetchone())


def list_messages(conversation_id: int, *, limit: int = 100) -> list[dict[str, Any]]:
    bounded_limit = min(max(int(limit), 1), 500)
    query = '''SELECT message_id, conversation_id, sender_type, message, citations,
                      model_version, created_at
               FROM "aiMessages" WHERE conversation_id = %s
               ORDER BY created_at, message_id LIMIT %s'''
    with get_pool().connection() as connection:
        cursor = connection.execute(query, (conversation_id, bounded_limit))
        return [_row_dict(cursor, row) for row in cursor.fetchall()]


def delete_message(message_id: int) -> bool:
    with get_pool().connection() as connection:
        return connection.execute('DELETE FROM "aiMessages" WHERE message_id = %s RETURNING message_id', (message_id,)).fetchone() is not None
