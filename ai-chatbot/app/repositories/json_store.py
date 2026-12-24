import json
import re
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path

from ..config import DATA_DIR, SAMPLE_DIR, UPLOAD_DIR
from ..providers.embeddings import embed_text
from ..providers.document_processing import clean_text


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def chunks_for_pages(document_id: str, pages: list[dict]) -> list[dict]:
    from ..providers.embeddings import split_text_chunks

    output = []
    for page in pages:
        page_number = int(page.get("page", 1))
        text = clean_text(page.get("text", ""))
        if not text:
            continue
        for fragment in split_text_chunks(text, chunk_tokens=350, overlap_tokens=50):
            vector, embedding_model = embed_text(fragment, "RETRIEVAL_DOCUMENT")
            output.append({
                "id": str(uuid.uuid4()),
                "documentId": document_id,
                "page": page_number,
                "text": fragment,
                "vector": vector,
                "embeddingModel": embedding_model,
            })
    return output


def classify_document(filename: str, text: str) -> str:
    from ..extraction import classify_document as classify

    return classify(filename, text)

def extract_date(text: str) -> str | None:
    patterns = [
        r"\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b",
        r"\b\d{4}-\d{2}-\d{2}\b",
        r"\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.I)
        if match:
            return match.group(0)
    return None


class JsonStore:
    def __init__(self) -> None:
        self.lock = threading.RLock()
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        SAMPLE_DIR.mkdir(parents=True, exist_ok=True)
        self.documents_path = DATA_DIR / "documents.json"
        self.conversations_path = DATA_DIR / "conversations.json"
        self.documents = self._load(self.documents_path, {"documents": [], "chunks": []})
        self.documents.setdefault("deletedSamples", [])
        self.conversations = self._load(self.conversations_path, {"conversations": []})
        self._seed_samples()

    @staticmethod
    def _load(path: Path, default: dict) -> dict:
        if not path.exists():
            return default
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return default

    @staticmethod
    def _save(path: Path, value: dict) -> None:
        temporary = path.with_suffix(path.suffix + ".tmp")
        temporary.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding="utf-8")
        temporary.replace(path)

    def _seed_samples(self) -> None:
        existing_names = {item["filename"] for item in self.documents["documents"]}
        for path in sorted(SAMPLE_DIR.glob("*.md")):
            if path.name in existing_names or path.name in self.documents["deletedSamples"]:
                continue
            category = "knowledge" if path.name.startswith("knowledge-") else "personal"
            text = path.read_text(encoding="utf-8")
            self.add_document(
                filename=path.name,
                category=category,
                pages=[{"page": 1, "text": text}],
                original_path=None,
                processing_status="indexed",
                uncertain=False,
                synthetic=True,
            )

    def add_document(self, filename: str, category: str, pages: list[dict], original_path: str | None,
                     processing_status: str, uncertain: bool, synthetic: bool = False) -> dict:
        with self.lock:
            document_id = str(uuid.uuid4())
            full_text = "\n\n".join(clean_text(page.get("text", "")) for page in pages)
            document = {
                "id": document_id,
                "filename": filename,
                "category": category,
                "documentType": classify_document(filename, full_text),
                "reportDate": extract_date(full_text),
                "uploadedAt": now_iso(),
                "status": processing_status,
                "uncertain": uncertain,
                "synthetic": synthetic,
                "text": full_text,
                "pages": [dict(page) for page in pages],
                "extraction": None,
                "summary": None,
                "originalPath": original_path,
            }
            chunks = chunks_for_pages(document_id, pages) if full_text else []
            if processing_status == "indexed" and not chunks:
                document["status"] = "requires_review"
            self.documents["documents"].append(document)
            self.documents["chunks"].extend(chunks)
            self._save(self.documents_path, self.documents)
            return document

    def list_documents(self) -> list[dict]:
        with self.lock:
            return [self._public_document(document, include_text=False) for document in self.documents["documents"]]

    def get_document(self, document_id: str) -> dict | None:
        with self.lock:
            document = next((d for d in self.documents["documents"] if d["id"] == document_id), None)
            return self._public_document(document, include_text=True) if document else None

    @staticmethod
    def _public_document(document: dict | None, include_text: bool) -> dict | None:
        if document is None:
            return None
        result = {key: value for key, value in document.items() if key != "originalPath"}
        if not include_text:
            result.pop("text", None)
            result.pop("pages", None)
            result.pop("extraction", None)
            result.pop("summary", None)
        return result

    def raw_document(self, document_id: str) -> dict | None:
        with self.lock:
            return next((d for d in self.documents["documents"] if d["id"] == document_id), None)

    def update_document(
        self, document_id: str, pages: list[dict], status: str, uncertain: bool,
        extraction: dict | None = None, summary: str | None = None,
    ) -> dict | None:
        with self.lock:
            document = next((d for d in self.documents["documents"] if d["id"] == document_id), None)
            if not document:
                return None
            self.documents["chunks"] = [c for c in self.documents["chunks"] if c["documentId"] != document_id]
            text = "\n\n".join(clean_text(page.get("text", "")) for page in pages)
            document.update({
                "text": text,
                "status": status,
                "uncertain": uncertain,
                "pages": [dict(page) for page in pages],
                "documentType": (extraction or {}).get("documentType") or classify_document(document["filename"], text),
                "reportDate": extract_date(text),
                "extraction": extraction,
                "summary": summary,
                "reviewRequired": bool((extraction or {}).get("reviewRequired", uncertain)),
            })
            if status == "indexed" and text:
                self.documents["chunks"].extend(chunks_for_pages(document_id, pages))
            self._save(self.documents_path, self.documents)
            return self._public_document(document, include_text=True)

    def delete_document(self, document_id: str) -> dict | None:
        with self.lock:
            document = next((d for d in self.documents["documents"] if d["id"] == document_id), None)
            if not document:
                return None
            self.documents["documents"] = [d for d in self.documents["documents"] if d["id"] != document_id]
            self.documents["chunks"] = [c for c in self.documents["chunks"] if c["documentId"] != document_id]
            if document.get("synthetic") and document["filename"] not in self.documents["deletedSamples"]:
                self.documents["deletedSamples"].append(document["filename"])
            self._save(self.documents_path, self.documents)
            return document

    def search_chunks(self, question: str, category: str, limit: int = 5) -> list[dict]:
        from ..providers.embeddings import cosine, embed_text, tokens

        with self.lock:
            docs = {doc["id"]: doc for doc in self.documents["documents"]}
            query_vector, _ = embed_text(question, "RETRIEVAL_QUERY")
            query_terms = set(tokens(question))
            scored = []
            for chunk in self.documents["chunks"]:
                doc = docs.get(chunk["documentId"])
                if not doc or doc["category"] != category or doc["status"] != "indexed":
                    continue
                words = set(tokens(chunk["text"]))
                overlap_count = len(query_terms & words)
                overlap = overlap_count / max(1, len(query_terms))
                vector_score = max(0.0, cosine(query_vector, chunk.get("vector", [])))
                score = 0.8 * overlap + 0.2 * vector_score
                if overlap_count > 0 or vector_score > 0.34:
                    scored.append((score, chunk, doc))
            scored.sort(key=lambda item: item[0], reverse=True)
            return [
                {
                    "score": round(score, 4),
                    "documentId": doc["id"],
                    "filename": doc["filename"],
                    "category": doc["category"],
                    "documentType": doc["documentType"],
                    "reportDate": doc.get("reportDate"),
                    "page": chunk["page"],
                    "text": chunk["text"],
                    "synthetic": doc.get("synthetic", False),
                    "uncertain": doc.get("uncertain", False),
                }
                for score, chunk, doc in scored[:limit]
            ]

    def create_conversation(self) -> dict:
        with self.lock:
            conversation = {
                "id": str(uuid.uuid4()),
                "title": "New chat",
                "createdAt": now_iso(),
                "updatedAt": now_iso(),
                "messages": [],
            }
            self.conversations["conversations"].insert(0, conversation)
            self._save(self.conversations_path, self.conversations)
            return conversation

    def list_conversations(self) -> list[dict]:
        with self.lock:
            return [{k: v for k, v in c.items() if k != "messages"} for c in self.conversations["conversations"]]

    def get_conversation(self, conversation_id: str) -> dict | None:
        with self.lock:
            return next((c for c in self.conversations["conversations"] if c["id"] == conversation_id), None)

    def save_message(self, conversation_id: str, role: str, content: str, citations: list[dict] | None = None,
                     route: str | None = None, mode: str | None = None) -> dict | None:
        with self.lock:
            conversation = self.get_conversation(conversation_id)
            if not conversation:
                return None
            message = {
                "id": str(uuid.uuid4()), "role": role, "content": content,
                "createdAt": now_iso(), "citations": citations or [], "route": route,
                "mode": mode,
            }
            conversation["messages"].append(message)
            if role == "user" and conversation["title"] == "New chat":
                conversation["title"] = content[:42] + ("…" if len(content) > 42 else "")
            conversation["updatedAt"] = now_iso()
            self.conversations["conversations"].sort(key=lambda item: item["updatedAt"], reverse=True)
            self._save(self.conversations_path, self.conversations)
            return message

    def rename_conversation(self, conversation_id: str, title: str) -> dict | None:
        with self.lock:
            conversation = self.get_conversation(conversation_id)
            if not conversation:
                return None
            conversation["title"] = title.strip()
            conversation["updatedAt"] = now_iso()
            self._save(self.conversations_path, self.conversations)
            return {k: v for k, v in conversation.items() if k != "messages"}

    def delete_conversation(self, conversation_id: str) -> bool:
        with self.lock:
            before = len(self.conversations["conversations"])
            self.conversations["conversations"] = [
                c for c in self.conversations["conversations"] if c["id"] != conversation_id
            ]
            if len(self.conversations["conversations"]) == before:
                return False
            self._save(self.conversations_path, self.conversations)
            return True

    def clear_conversations(self) -> None:
        with self.lock:
            self.conversations = {"conversations": []}
            self._save(self.conversations_path, self.conversations)


store = JsonStore()
