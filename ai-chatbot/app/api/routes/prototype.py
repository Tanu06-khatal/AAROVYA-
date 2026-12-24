"""Routes retained for the original local React prototype."""
from pathlib import Path

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

from ...config import GEMINI_API_KEY, GEMINI_MODEL, GEMINI_OCR_ENABLED, RAG_EMBEDDING_PROVIDER
from ...database import database_ready
from ...providers.document_processing import tesseract_health
from ...providers.embeddings import embedding_health
from ...providers.gemini import check_connection as check_gemini_connection
from ...repositories.json_store import store
from ...schemas import ChatRequest, RenameRequest
from ...services import chat as chat_service
from ...services import documents as document_service

router = APIRouter()


@router.get("/")
def root():
    return {"name": "AAROVYA AI", "message": "Local healthcare chatbot prototype", "docs": "/docs"}


@router.get("/api/ai/health")
def health():
    tesseract = tesseract_health()
    tesseract_available = bool(tesseract["available"])
    gemini_ocr_configured = GEMINI_OCR_ENABLED and bool(GEMINI_API_KEY)
    gemini_reachable, gemini_error = check_gemini_connection()
    embedding = embedding_health()
    db_ready = database_ready()
    return {
        "status": "ok",
        "backendStatus": "ok",
        "geminiConfigured": bool(GEMINI_API_KEY),
        "geminiConnectivity": "reachable" if gemini_reachable else "unreachable",
        "geminiError": gemini_error,
        "model": GEMINI_MODEL,
        "embeddingProvider": RAG_EMBEDDING_PROVIDER,
        "embeddingStatus": "ready" if embedding["ready"] else "not_ready",
        "databaseProvider": "json-files",
        "databaseStatus": "available" if store.documents_path.exists() and store.conversations_path.exists() else "initializing",
        "postgresqlStatus": "available" if db_ready else "unavailable",
        "vectorStoreProvider": "local-hash-vectors-in-json",
        "vectorStoreStatus": "available" if bool(store.documents.get("chunks")) else "empty",
        "tesseractAvailable": tesseract_available,
        "tesseractLanguages": tesseract,
        "geminiOcrConfigured": gemini_ocr_configured,
        "geminiOcrMaySendImageContentToGoogle": gemini_ocr_configured,
        "ocrAvailable": tesseract_available,
        "ocrProvider": "tesseract" if tesseract_available else "manual-review-fallback",
        "ocrFallbackProvider": "gemini-configured-connectivity-unverified" if gemini_ocr_configured else "none",
        "syntheticSamplesLoaded": sum(1 for item in store.list_documents() if item.get("synthetic")),
        "localOnly": True,
    }


@router.post("/api/ai/chat")
def chat(request: ChatRequest):
    return chat_service.chat(request)


@router.post("/api/ai/rag/query")
def personal_query(payload: ChatRequest):
    return chat_service.query(payload.message, "personal")


@router.post("/api/ai/knowledge/query")
def knowledge_query(payload: ChatRequest):
    return chat_service.query(payload.message, "knowledge")


@router.get("/api/ai/documents")
def documents(category: str | None = None):
    records = store.list_documents()
    return [record for record in records if category is None or record["category"] == category]


@router.post("/api/ai/documents/upload")
async def upload_document(file: UploadFile = File(...), category: str = Form("personal")):
    return await document_service.upload(file, category)


@router.get("/api/ai/documents/{document_id}/file")
def document_file(document_id: str):
    document = store.raw_document(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    path = Path(document.get("originalPath") or "")
    if not path.is_file():
        raise HTTPException(status_code=404, detail="Original file is not available for this sample document")
    return FileResponse(path, filename=document["filename"], media_type="application/octet-stream")


@router.get("/api/ai/documents/{document_id}")
def get_document(document_id: str):
    record = store.get_document(document_id)
    if not record:
        raise HTTPException(status_code=404, detail="Document not found")
    return record


@router.post("/api/ai/documents/{document_id}/reprocess")
def reprocess_document(document_id: str):
    return document_service.reprocess(document_id)


@router.delete("/api/ai/documents/{document_id}")
def delete_document(document_id: str):
    return document_service.delete(document_id)


@router.get("/api/ai/conversations")
def conversations():
    return store.list_conversations()


@router.post("/api/ai/conversations")
def create_conversation():
    item = store.create_conversation()
    return {key: value for key, value in item.items() if key != "messages"}


@router.delete("/api/ai/conversations/clear")
def clear_conversations():
    store.clear_conversations()
    return {"cleared": True}


@router.get("/api/ai/conversations/{conversation_id}")
def get_conversation(conversation_id: str):
    item = store.get_conversation(conversation_id)
    if not item:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return item


@router.patch("/api/ai/conversations/{conversation_id}")
def rename_conversation(conversation_id: str, request: RenameRequest):
    item = store.rename_conversation(conversation_id, request.title)
    if not item:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return item


@router.delete("/api/ai/conversations/{conversation_id}")
def delete_conversation(conversation_id: str):
    if not store.delete_conversation(conversation_id):
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"deleted": True, "id": conversation_id}
