"""Authorized multilingual E5 indexing and pgvector retrieval orchestration."""
from __future__ import annotations

from collections.abc import Sequence
from typing import Any

from ..providers.embeddings import EMBEDDING_MODEL, VECTOR_SIZE, embed_text, split_text_chunks
from ..repositories import postgres
from ..safety import authorize_manifest
from ..schemas.internal import InternalManifest


class CitationValidationError(ValueError):
    pass


def _page_aware_chunks(pages: Sequence[dict[str, Any]]) -> list[dict[str, Any]]:
    chunks: list[dict[str, Any]] = []
    chunk_number = 0
    for page in pages:
        text = str(page.get("text", "")).strip()
        if not text:
            continue
        page_number = int(page["page"]) if page.get("page") is not None else None
        for fragment in split_text_chunks(text, chunk_tokens=350, overlap_tokens=50):
            if not fragment:
                continue
            vector, model = embed_text(fragment, "RETRIEVAL_DOCUMENT")
            if len(vector) != VECTOR_SIZE:
                raise ValueError(f"Embedding provider returned {len(vector)} dimensions; expected {VECTOR_SIZE}")
            chunks.append({
                "text": fragment,
                "chunk_number": chunk_number,
                "page_number": page_number,
                "embedding": vector,
                "embedding_model": model,
            })
            chunk_number += 1
    return chunks


def index_authorized_record_version(
    *, record_version_id: int,
    pages: Sequence[dict[str, Any]],
    manifest: InternalManifest,
    request_id: str,
    job_id: str | None = None,
) -> dict[str, Any]:
    """Index only a record version allowed by a signed manifest and live owner check."""
    allowed_ids = authorize_manifest(manifest, request_id=request_id, job_id=job_id)
    record_version_id = int(record_version_id)
    if record_version_id not in allowed_ids:
        raise PermissionError("Record version is outside the authorized source manifest")
    chunks = _page_aware_chunks(pages)
    models = {chunk["embedding_model"] for chunk in chunks}
    if len(models) > 1:
        raise ValueError("One index operation cannot mix embedding models")
    model = next(iter(models), EMBEDDING_MODEL)
    chunk_ids = postgres.replace_chunks(
        record_version_id=record_version_id,
        authorized_record_version_ids=allowed_ids,
        chunks=chunks,
        embedding_model=model,
    )
    return {
        "recordVersionId": str(record_version_id),
        "chunkIds": [str(value) for value in chunk_ids],
        "chunkCount": len(chunk_ids),
        "embeddingModel": model,
    }


def index_approved_knowledge_source(
    *, source_id: int, source_version: str,
) -> dict[str, Any]:
    """Index one immutable knowledge version; repository rechecks approval in-transaction."""
    content = postgres.get_approved_knowledge_content(source_id=int(source_id), source_version=source_version)
    chunks = _page_aware_chunks([{"page": None, "text": content}])
    models = {chunk["embedding_model"] for chunk in chunks}
    if len(models) > 1:
        raise ValueError("One index operation cannot mix embedding models")
    model = next(iter(models), EMBEDDING_MODEL)
    chunk_ids = postgres.replace_chunks(
        source_id=int(source_id),
        expected_source_version=source_version,
        chunks=chunks,
        embedding_model=model,
    )
    return {
        "sourceId": str(source_id),
        "sourceVersion": source_version,
        "chunkIds": [str(value) for value in chunk_ids],
        "chunkCount": len(chunk_ids),
        "embeddingModel": model,
    }


def _dependency(chunk: dict[str, Any]) -> dict[str, Any]:
    return {
        "chunkId": str(chunk["chunkId"]),
        "recordVersionId": chunk.get("recordVersionId"),
        "sourceId": chunk.get("sourceId"),
        "sourceVersion": chunk.get("sourceVersion"),
        "pageNumber": chunk.get("pageNumber"),
    }


def _citation(chunk: dict[str, Any]) -> dict[str, Any]:
    dependency = _dependency(chunk)
    if dependency["recordVersionId"] is None and dependency["sourceId"] is None:
        raise CitationValidationError("Retrieved chunk has no source owner")
    return dependency


def retrieve_for_manifest(
    *, query: str,
    manifest: InternalManifest,
    request_id: str,
    job_id: str | None = None,
    limit: int = 5,
) -> dict[str, Any]:
    """Reauthorize scope, then filter current source rows in SQL before ranking."""
    allowed_ids = authorize_manifest(manifest, request_id=request_id, job_id=job_id)
    query_vector, model = embed_text(query, "RETRIEVAL_QUERY")
    if len(query_vector) != VECTOR_SIZE:
        raise ValueError(f"Embedding provider returned {len(query_vector)} dimensions; expected {VECTOR_SIZE}")
    retrieved = postgres.search_authorized_chunks(
        query_embedding=query_vector,
        record_version_ids=allowed_ids,
        limit=min(max(int(limit), 1), 5),
    )
    dependencies = [_dependency(chunk) for chunk in retrieved]
    return {
        "results": retrieved,
        "dependencies": dependencies,
        "authorizedRecordVersionIds": [str(value) for value in allowed_ids],
        "embeddingModel": model,
    }


def assert_retrieved_chunks_current(retrieved_chunks: Sequence[dict[str, Any]]) -> None:
    """Fail closed if a cited or contextual chunk was withdrawn during generation."""
    chunk_ids = {int(chunk["chunkId"]) for chunk in retrieved_chunks}
    if not chunk_ids:
        return
    current_ids = postgres.active_chunk_ids(sorted(chunk_ids))
    if current_ids != chunk_ids:
        raise PermissionError("One or more retrieved source chunks are no longer available")


def validate_citations(
    requested_chunk_ids: Sequence[str | int],
    retrieved_chunks: Sequence[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Resolve citations exclusively from retrieved rows; reject invented IDs."""
    available = {str(chunk["chunkId"]): chunk for chunk in retrieved_chunks}
    citations = []
    seen: set[str] = set()
    for requested in requested_chunk_ids:
        chunk_id = str(requested)
        if chunk_id not in available:
            raise CitationValidationError("Citation refers to a chunk outside the authorized retrieval set")
        if chunk_id in seen:
            continue
        seen.add(chunk_id)
        citations.append(_citation(available[chunk_id]))
    return citations


def save_assistant_message(
    *, conversation_id: int,
    message: str,
    model_version: str,
    requested_chunk_ids: Sequence[str | int],
    retrieved_chunks: Sequence[dict[str, Any]],
    scoped_record_ids: Sequence[str] = (),
) -> dict[str, Any]:
    """Persist citations and all retrieved source dependencies, including uncited context."""
    citations = validate_citations(requested_chunk_ids, retrieved_chunks)
    dependencies = [_dependency(chunk) for chunk in retrieved_chunks]
    retrieved_record_ids = {item["recordVersionId"] for item in dependencies}
    dependencies.extend({"recordVersionId": record_id} for record_id in scoped_record_ids
                        if record_id not in retrieved_record_ids)
    message_id = postgres.insert_message(
        conversation_id=conversation_id,
        sender_type="ASSISTANT",
        message=message,
        citations=citations,
        dependencies=dependencies,
        model_version=model_version,
    )
    return {
        "messageId": str(message_id),
        "citations": citations,
        "dependencies": dependencies,
    }


def invalidate_indexes(*, record_version_ids: Sequence[int] = (), source_ids: Sequence[int] = ()) -> int:
    """Invalidate derived embeddings while retaining owner-owned source content."""
    return postgres.invalidate_chunk_indexes(
        record_version_ids=record_version_ids,
        source_ids=source_ids,
    )
