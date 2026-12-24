"""Document operations shared by the prototype API routes."""
from pathlib import Path
from importlib.metadata import PackageNotFoundError, version

from fastapi import HTTPException
import fitz
import pytesseract

from ..config import GEMINI_MODEL, MAX_UPLOAD_BYTES, UPLOAD_DIR
from ..extraction import MedicalObservation, compare_trend, extract_structured, summarize_extraction
from ..providers.document_processing import DocumentError, _tesseract_binary, check_file, extract_document
from ..repositories.postgres import insert_artifacts
from ..repositories.json_store import store


async def upload(file, category: str) -> dict:
    import uuid

    if category not in {"personal", "knowledge"}:
        raise HTTPException(status_code=400, detail="category must be personal or knowledge")
    filename = Path(file.filename or "upload").name[:180]
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds the configured upload limit")
    try:
        extension = check_file(filename, content)
    except DocumentError as exc:
        raise HTTPException(status_code=415, detail=str(exc)) from exc
    document_id = str(uuid.uuid4())
    stored_path = UPLOAD_DIR / f"{document_id}{extension}"
    stored_path.write_bytes(content)
    document = store.add_document(filename, category, [], str(stored_path), "uploaded", False)
    document_id = document["id"]
    store.update_document(document_id, [], "extracting", False)
    try:
        pages, extraction_status, uncertain = extract_document(content, extension)
        extraction, summary = _structured_result(pages, filename, uncertain)
        status = "indexed" if extraction_status == "extracted" and not extraction.review_required else "requires_review"
        return store.update_document(
            document_id, pages, status, uncertain,
            extraction=extraction.model_dump(by_alias=True, mode="json"), summary=summary,
        )
    except DocumentError as exc:
        store.update_document(document_id, [], "failed", True)
        raise HTTPException(status_code=422, detail=str(exc)) from exc


def reprocess(document_id: str) -> dict:
    document = store.raw_document(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    path = Path(document.get("originalPath") or "")
    if not path.is_file():
        raise HTTPException(status_code=400, detail="Synthetic sample documents cannot be reprocessed")
    content = path.read_bytes()
    try:
        extension = check_file(path.name, content)
        pages, extraction_status, uncertain = extract_document(content, extension)
    except DocumentError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    extraction, summary = _structured_result(pages, document["filename"], uncertain)
    return store.update_document(
        document_id, pages,
        "indexed" if extraction_status == "extracted" and not extraction.review_required else "requires_review",
        uncertain, extraction=extraction.model_dump(by_alias=True, mode="json"), summary=summary,
    )


def _structured_result(pages: list[dict], filename: str, uncertain: bool):
    extraction = extract_structured(pages, filename)
    if uncertain and not extraction.review_required:
        extraction.review_required = True
    return extraction, summarize_extraction(extraction)


def _package_version(distribution: str) -> str:
    try:
        return version(distribution)
    except PackageNotFoundError:
        return "unknown"


def _pipeline_version(external_gemini: bool) -> str:
    binary = _tesseract_binary()
    tesseract_version = "unavailable"
    if binary:
        try:
            pytesseract.pytesseract.tesseract_cmd = binary
            tesseract_version = str(pytesseract.get_tesseract_version()).splitlines()[0][:30]
        except Exception:
            tesseract_version = "unavailable"
    parts = [
        f"pymupdf-{fitz.VersionBind}",
        f"pillow-{_package_version('Pillow')}",
        f"tesseract-{tesseract_version}",
    ]
    if external_gemini:
        parts.append(f"gemini-{GEMINI_MODEL}")
    return ("document-pipeline/" + ";".join(parts))[:150]


def process_for_job(*, job_id: int, filename: str, content: bytes, language: str = "en") -> dict:
    """Process a trusted owner-backend job and persist its four AI artifacts.

    The caller must authenticate the job and supply the exact bytes authorized
    by its short-lived source manifest. The public prototype upload route does
    not accept job IDs and continues to use the local JSON store.
    """
    if language not in {"en", "hi", "mr"}:
        raise DocumentError("language must be en, hi, or mr")
    extension = check_file(filename, content)
    pages, extraction_status, uncertain = extract_document(content, extension)
    extraction, summary = _structured_result(pages, filename, uncertain)
    processing_status = extraction_status if not extraction.review_required else "requires_review"
    document_type = extraction.document_type
    model_version = _pipeline_version(any(page.get("externalProvider") == "google_gemini" for page in pages))
    review_status = "UNREVIEWED"
    artifacts = [
        {
            "artifact_type": "OCR",
            "content": {
                "pages": pages,
                "status": extraction_status,
                "reviewRequired": extraction.review_required,
                "externalContentSentToGoogle": any(page.get("externalProvider") == "google_gemini" for page in pages),
            },
            "model_version": model_version,
            "language": language,
            "review_status": review_status,
        },
        {
            "artifact_type": "CLASSIFICATION",
            "content": {"documentType": document_type, "method": "rules-v1"},
            "model_version": "classification-rules-v1",
            "language": language,
            "review_status": review_status,
        },
        {
            "artifact_type": "EXTRACTION",
            "content": extraction.model_dump(by_alias=True, mode="json"),
            "model_version": "structured-extraction-rules-v1",
            "language": language,
            "review_status": review_status,
        },
        {
            "artifact_type": "SUMMARY",
            "content": {"summary": summary, "reviewRequired": extraction.review_required},
            "model_version": "fact-summary-v1",
            "language": language,
            "review_status": review_status,
        },
    ]
    artifact_ids = insert_artifacts(job_id=job_id, artifacts=artifacts)
    return {
        "jobId": str(job_id),
        "processingStatus": processing_status,
        "reviewRequired": extraction.review_required,
        "documentType": document_type,
        "pages": pages,
        "extraction": extraction.model_dump(by_alias=True, mode="json"),
        "summary": summary,
        "artifactIds": [str(value) for value in artifact_ids],
        "modelVersion": model_version,
    }


def compare_and_store_trend(
    *, job_id: int,
    observations: list[MedicalObservation | dict],
    language: str = "en",
) -> dict:
    """Compare validated historical observations and persist a TRENDS artifact.

    The owner-backend job coordinator must authorize the source record versions
    before supplying observations here; this helper does not fetch records.
    """
    if language not in {"en", "hi", "mr"}:
        raise DocumentError("language must be en, hi, or mr")
    validated = [
        item if isinstance(item, MedicalObservation) else MedicalObservation.model_validate(item)
        for item in observations
    ]
    trend = compare_trend(validated)
    content = trend.model_dump(by_alias=True, mode="json")
    artifact_ids = insert_artifacts(job_id=job_id, artifacts=[{
        "artifact_type": "TRENDS",
        "content": content,
        "model_version": "trend-comparison-rules-v1",
        "language": language,
        "review_status": "UNREVIEWED",
    }])
    return {
        "jobId": str(job_id),
        "trend": content,
        "artifactIds": [str(value) for value in artifact_ids],
    }


def delete(document_id: str) -> dict:
    document = store.delete_document(document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    path = Path(document.get("originalPath") or "")
    if path.is_file():
        path.unlink()
    return {"deleted": True, "id": document_id}
