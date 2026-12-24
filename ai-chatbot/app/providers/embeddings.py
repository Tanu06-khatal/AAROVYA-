import hashlib
import math
import re
import threading
from collections import Counter
from typing import Any

from ..config import EMBEDDING_MODEL, RAG_EMBEDDING_PROVIDER

TOKEN_RE = re.compile(r"[a-z0-9]+(?:[.'-][a-z0-9]+)*", re.I)
VECTOR_SIZE = 384
REQUIRED_E5_MODEL = "intfloat/multilingual-e5-small"
STOP_WORDS = {"a", "an", "and", "are", "blood", "did", "do", "does", "for", "i", "in", "is", "it", "me", "my", "of", "on", "please", "the", "this", "to", "was", "what", "when", "where", "which", "with"}
_model: Any = None
_model_lock = threading.Lock()
_model_error: str | None = None


def tokens(text: str) -> list[str]:
    words = [word.lower() for word in TOKEN_RE.findall(text) if word.lower() not in STOP_WORDS]
    return words + [f"{left}_{right}" for left, right in zip(words, words[1:])]


def local_embedding(text: str) -> list[float]:
    """Deterministic feature-hashed TF vectors for the explicitly selected demo provider."""
    counts = Counter(tokens(text))
    vector = [0.0] * VECTOR_SIZE
    for token, frequency in counts.items():
        digest = hashlib.blake2b(token.encode("utf-8"), digest_size=8).digest()
        index = int.from_bytes(digest, "big") % VECTOR_SIZE
        vector[index] += 1.0 + math.log(frequency)
    norm = math.sqrt(sum(value * value for value in vector)) or 1.0
    return [value / norm for value in vector]


def _load_sentence_model():
    global _model, _model_error
    if EMBEDDING_MODEL != REQUIRED_E5_MODEL:
        raise ValueError(f"RAG uses the required embedding model {REQUIRED_E5_MODEL}")
    if _model is None:
        with _model_lock:
            if _model is None:
                try:
                    from sentence_transformers import SentenceTransformer

                    _model = SentenceTransformer(EMBEDDING_MODEL)
                    if int(_model.get_sentence_embedding_dimension()) != VECTOR_SIZE:
                        raise ValueError(f"{EMBEDDING_MODEL} must produce {VECTOR_SIZE}-dimensional vectors")
                    _model_error = None
                except Exception as exc:
                    _model_error = type(exc).__name__
                    raise
    return _model


def embedding_health() -> dict[str, str | bool | int]:
    provider = RAG_EMBEDDING_PROVIDER
    health: dict[str, str | bool | int] = {
        "provider": provider,
        "model": EMBEDDING_MODEL if provider in {"sentence-transformers", "e5"} else provider,
        "ready": _model is not None if provider in {"sentence-transformers", "e5"} else provider == "local",
    }
    if provider in {"sentence-transformers", "e5"}:
        health["dimensions"] = VECTOR_SIZE
        health["normalized"] = True
        if _model_error:
            health["error"] = _model_error
    return health



def split_text_chunks(text: str, chunk_tokens: int = 350, overlap_tokens: int = 50) -> list[str]:
    if chunk_tokens <= overlap_tokens or overlap_tokens < 0:
        raise ValueError("Chunk size must be greater than a non-negative overlap")
    if RAG_EMBEDDING_PROVIDER in {"sentence-transformers", "e5"}:
        model = _load_sentence_model()
        tokenizer = model.tokenizer
        model_limit = max(1, int(getattr(model, "max_seq_length", 512)) - 16)
        chunk_tokens = min(chunk_tokens, model_limit)
        overlap_tokens = min(overlap_tokens, max(0, chunk_tokens - 1))
        token_ids = tokenizer.encode(text, add_special_tokens=False)
        output = []
        start = 0
        while start < len(token_ids):
            end = min(start + chunk_tokens, len(token_ids))
            fragment = tokenizer.decode(token_ids[start:end], skip_special_tokens=True).strip()
            if fragment:
                output.append(fragment)
            if end >= len(token_ids):
                break
            start = end - overlap_tokens
        return output

    words = re.findall(r"\S+", text)
    output = []
    start = 0
    while start < len(words):
        end = min(start + chunk_tokens, len(words))
        fragment = " ".join(words[start:end]).strip()
        if fragment:
            output.append(fragment)
        if end >= len(words):
            break
        start = end - overlap_tokens
    return output

def embed_text(text: str, task_type: str) -> tuple[list[float], str]:
    if RAG_EMBEDDING_PROVIDER in {"sentence-transformers", "e5"}:
        prefix = "query: " if task_type in {"RETRIEVAL_QUERY", "query"} else "passage: "
        values = _load_sentence_model().encode(
            prefix + text,
            normalize_embeddings=True,
            convert_to_numpy=True,
        ).tolist()
        if len(values) != VECTOR_SIZE:
            raise ValueError(f"Embedding model returned {len(values)} dimensions; expected {VECTOR_SIZE}")
        vector = [float(value) for value in values]
        if not all(math.isfinite(value) for value in vector):
            raise ValueError("Embedding model returned a non-finite value")
        norm = math.sqrt(sum(value * value for value in vector))
        if not norm:
            raise ValueError("Embedding model returned a zero vector")
        return [value / norm for value in vector], EMBEDDING_MODEL

    if RAG_EMBEDDING_PROVIDER == "local":
        return local_embedding(text), "local-hash-tfidf"
    raise RuntimeError(f"Unsupported RAG_EMBEDDING_PROVIDER: {RAG_EMBEDDING_PROVIDER}")


def cosine(left: list[float], right: list[float]) -> float:
    if len(left) != len(right):
        return 0.0
    return sum(a * b for a, b in zip(left, right))
