"""Authorized, source-grounded internal chat orchestration."""
from __future__ import annotations

import re

from fastapi import HTTPException

from ..providers.generation import (
    GenerationTemporaryError,
    GenerationUnavailable,
    get_provider,
)
from ..schemas.internal import ChatRequest, ChatResponse, Citation, GatewaySourceManifest, SourceDependencies
from . import rag

LIMITATIONS = [
    "Educational information only; this is not a diagnosis.",
    "No prescriptions or medication changes are provided.",
    "The response is limited to the authorized retrieved evidence.",
]
_SOURCE_MARKER = re.compile(r"\[S(\d+)\]")
_ABSTENTIONS = {
    "en": "I do not have enough verified information in the authorized sources to answer this safely.",
    "hi": "अधिकृत स्रोतों में इस प्रश्न का सुरक्षित उत्तर देने के लिए पर्याप्त सत्यापित जानकारी नहीं है।",
    "mr": "अधिकृत स्रोतांमध्ये या प्रश्नाचे सुरक्षित उत्तर देण्यासाठी पुरेशी पडताळलेली माहिती नाही.",
}


def _error(code: str, message: str, status: int, retryable: bool = False) -> HTTPException:
    return HTTPException(status_code=status, detail={"code": code, "message": message, "retryable": retryable})


def chat(request: ChatRequest) -> ChatResponse:
    retrieved = rag.retrieve_for_manifest(
        query=request.message,
        manifest=request.sourceManifest,
        request_id=request.requestId,
    )["results"]
    if not retrieved:
        answer = _ABSTENTIONS[request.language]
        model_version = "safe-abstention-v1"
        selected_chunks = []
    else:
        provider = get_provider()
        try:
            answer = provider.generate(
                request.message,
                history=[],  # Do not reuse unrestricted conversation history.
                evidence=retrieved[:5],
                language=request.language,
            ).strip()
        except GenerationTemporaryError as exc:
            raise _error("GENERATION_UNAVAILABLE", "The answer service is temporarily unavailable.", 503, True) from exc
        except GenerationUnavailable as exc:
            raise _error("GENERATION_NOT_CONFIGURED", "The answer service is not configured.", 503) from exc
        model_version = provider.model_version
        if not answer:
            answer = _ABSTENTIONS[request.language]

        markers = [int(number) for number in _SOURCE_MARKER.findall(answer)]
        if any(number < 1 or number > len(retrieved) for number in markers):
            # Invalid generated citations invalidate the response; never return a fabricated source.
            answer = _ABSTENTIONS[request.language]
            selected_chunks = []
            model_version = f"{model_version}:citation-rejected"
        else:
            selected_chunks = []
            seen: set[int] = set()
            for number in markers:
                index = number - 1
                if index not in seen:
                    seen.add(index)
                    selected_chunks.append(retrieved[index])

    citations = [Citation(**rag.validate_citations([item["chunkId"]], retrieved)[0]) for item in selected_chunks]
    rag.authorize_manifest(
        request.sourceManifest,
        request_id=request.requestId,
    )
    try:
        rag.assert_retrieved_chunks_current(retrieved)
    except PermissionError as exc:
        raise _error(
            "SOURCE_AUTHORIZATION_REVOKED",
            "One or more sources are no longer available.",
            403,
        ) from exc
    saved = rag.save_assistant_message(
        conversation_id=int(request.conversationId),
        message=answer,
        model_version=model_version,
        requested_chunk_ids=[item["chunkId"] for item in selected_chunks],
        retrieved_chunks=retrieved,
        scoped_record_ids=request.sourceManifest.recordVersionIds
        if isinstance(request.sourceManifest, GatewaySourceManifest) else (),
    )
    dependencies = saved["dependencies"]
    return ChatResponse(
        messageId=saved["messageId"],
        message=answer,
        citations=citations,
        modelVersion=model_version,
        limitations=LIMITATIONS,
        requestId=request.requestId,
        sourceDependencies=SourceDependencies(
            recordVersionIds=sorted({str(item["recordVersionId"]) for item in dependencies if item.get("recordVersionId")}),
            knowledgeSourceIds=sorted({str(item["sourceId"]) for item in dependencies if item.get("sourceId")}),
        ),
    )
