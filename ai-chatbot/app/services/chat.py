"""Chat orchestration for the preserved local prototype API."""
from __future__ import annotations

import re

from ..providers.gemini import (
    GeminiConnectionError,
    GeminiTemporaryError,
    answer as gemini_answer,
)
from ..config import GENERATION_PROVIDER
from ..repositories.json_store import store
from ..schemas import ChatRequest, ChatResponse

GREETING_RE = re.compile(r"^(hi|hello|hey|good morning|good afternoon|good evening)[!.? ]*$", re.I)
PERSONAL_TERMS = ("my ", "mine", "uploaded", "report", "prescription", "discharge", "compare", "latest", "previous")
EXPLAIN_TERMS = ("explain", "what does", "what do", "mean", "interpret", "summarize", "compare")
HEALTH_TERMS = ("health", "cbc", "blood", "haemoglobin", "hemoglobin", "lft", "kft", "thyroid", "tsh", "lipid", "cholesterol", "medicine", "prescription", "medical", "report", "test")


def route_question(message: str) -> str:
    normalized = message.lower()
    if GREETING_RE.match(normalized.strip()):
        return "general"
    personal = any(term in normalized for term in PERSONAL_TERMS)
    health = any(term in normalized for term in HEALTH_TERMS)
    explanatory = any(term in normalized for term in EXPLAIN_TERMS)
    if personal and explanatory:
        return "combined"
    if personal:
        return "personal"
    if health:
        return "knowledge"
    return "general"


def citation_list(results: list[dict]) -> list[dict]:
    return [
        {
            "id": f"S{index + 1}",
            "documentId": item["documentId"],
            "filename": item["filename"],
            "documentType": item["documentType"],
            "page": item["page"],
            "reportDate": item.get("reportDate"),
            "category": item["category"],
            "synthetic": item.get("synthetic", False),
            "uncertain": item.get("uncertain", False),
            "snippet": item["text"][:240],
        }
        for index, item in enumerate(results)
    ]


def evidence_for(message: str, route: str) -> list[dict]:
    categories = {"personal": ["personal"], "knowledge": ["knowledge"], "combined": ["personal", "knowledge"]}.get(route, [])
    results = []
    for category in categories:
        results.extend(store.search_chunks(message, category, limit=4))
    results.sort(key=lambda item: item["score"], reverse=True)
    return results[:6]


def missing_evidence_message(route: str, results: list[dict]) -> str | None:
    personal_results = [item for item in results if item["category"] == "personal"]
    knowledge_results = [item for item in results if item["category"] == "knowledge"]
    if route == "personal" and not personal_results:
        return "I couldn't locate supporting information in the synthetic or uploaded personal documents. Upload the relevant report or check the document text before relying on a value."
    if route == "knowledge" and not knowledge_results:
        return "I couldn't find supporting material in the local healthcare knowledge library, so I can't give an evidence-backed answer yet."
    if route == "combined" and not personal_results:
        return "I couldn't locate the personal report evidence needed to answer that part. I won't infer a value. Upload the report or ask a general question instead."
    return None


def local_evidence_answer(evidence: list[dict]) -> str:
    if not evidence:
        return "Gemini is temporarily unavailable, and I found no local evidence for this question. I haven't generated an answer. Check the connection or add a relevant document."
    sections = ["Gemini is temporarily unavailable. The excerpts below are local source text, not a Gemini-generated explanation. Please verify them against the original document."]
    for index, item in enumerate(evidence[:3], start=1):
        excerpt = item["text"].strip()
        if len(excerpt) > 700:
            excerpt = excerpt[:697].rstrip() + "..."
        sections.append(f"[S{index}] {item['filename']} (page {item['page']})\n{excerpt}")
    return "\n\n".join(sections)


def generate_or_fallback(message: str, history: list[dict], evidence: list[dict]) -> tuple[str, str]:
    try:
        mode = "mock" if GENERATION_PROVIDER == "mock" else "gemini"
        return gemini_answer(message, history, evidence), mode
    except (GeminiConnectionError, GeminiTemporaryError):
        return local_evidence_answer(evidence), "local"


def chat(request: ChatRequest) -> ChatResponse:
    conversation = store.get_conversation(request.conversationId) if request.conversationId else None
    if request.conversationId and not conversation:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Conversation not found")
    if conversation is None:
        conversation = store.create_conversation()
    store.save_message(conversation["id"], "user", request.message)
    route = route_question(request.message)
    evidence = evidence_for(request.message, route)
    citations = citation_list(evidence)
    reply = missing_evidence_message(route, evidence)
    response_mode = "local"
    if reply is None:
        current = store.get_conversation(conversation["id"])
        history = [
            {"role": "user" if item["role"] == "user" else "model", "content": item["content"]}
            for item in current["messages"][:-1]
        ]
        reply, response_mode = generate_or_fallback(request.message, history, evidence)
        if citations:
            reply += "\n\nSources: " + ", ".join(f"[S{i + 1}] {source['filename']} (page {source['page']})" for i, source in enumerate(citations))
    store.save_message(conversation["id"], "assistant", reply, citations, route, response_mode)
    return ChatResponse(conversationId=conversation["id"], reply=reply, route=route, mode=response_mode, citations=citations)


def query(message: str, category: str) -> dict:
    results = store.search_chunks(message, category, limit=6)
    route = "personal" if category == "personal" else "knowledge"
    missing = missing_evidence_message(route, results)
    if missing:
        reply, mode = missing, "local"
    else:
        reply, mode = generate_or_fallback(message, [], results)
    return {"answer": reply, "citations": citation_list(results), "results": results, "mode": mode}
