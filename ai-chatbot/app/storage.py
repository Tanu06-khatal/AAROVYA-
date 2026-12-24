"""Backward-compatible import path for the JSON prototype repository."""
from .repositories.json_store import JsonStore, chunks_for_pages, classify_document, extract_date, now_iso, store

__all__ = ["JsonStore", "chunks_for_pages", "classify_document", "extract_date", "now_iso", "store"]
