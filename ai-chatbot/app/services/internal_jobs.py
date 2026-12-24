"""Development-only job handoff adapter pending Backend Member 3 integration.

Production job ownership and durable state remain in Member 3's aiJobs table.
This adapter deliberately stores no clinical content and is process-local.
"""
from __future__ import annotations

import hashlib
import json
import threading
from typing import Any


class JobConflict(Exception):
    pass


class JobNotFound(Exception):
    pass


class DevelopmentJobAdapter:
    def __init__(self) -> None:
        self._lock = threading.RLock()
        self._jobs: dict[str, dict[str, Any]] = {}

    @staticmethod
    def _fingerprint(payload: dict[str, Any]) -> str:
        encoded = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        return hashlib.sha256(encoded).hexdigest()

    def submit(self, payload: dict[str, Any]) -> dict[str, str]:
        job_id = str(payload["jobId"])
        fingerprint = self._fingerprint(payload)
        with self._lock:
            current = self._jobs.get(job_id)
            if current:
                if current["fingerprint"] != fingerprint:
                    raise JobConflict("jobId was already submitted with a different payload")
                return {"jobId": job_id, "status": current["status"]}
            self._jobs[job_id] = {
                "fingerprint": fingerprint,
                "status": "QUEUED",
                "artifactIds": [],
                "errorCode": None,
            }
            return {"jobId": job_id, "status": "QUEUED"}

    def get(self, job_id: str) -> dict[str, Any]:
        with self._lock:
            record = self._jobs.get(str(job_id))
            if record is None:
                raise JobNotFound
            return {key: record[key] for key in ("status", "artifactIds", "errorCode")}

    def cancel(self, job_id: str) -> dict[str, str]:
        with self._lock:
            record = self._jobs.get(str(job_id))
            if record is None:
                raise JobNotFound
            if record["status"] not in {"QUEUED", "RUNNING"}:
                raise JobConflict("terminal jobs cannot be cancelled")
            record["status"] = "CANCELLED"
            return {"jobId": str(job_id), "status": "CANCELLED"}

    def publish(self, job_id: str, artifact_ids: list[str]) -> bool:
        """Development worker hook: never publish after cancellation."""
        with self._lock:
            record = self._jobs.get(str(job_id))
            if record is None:
                raise JobNotFound
            if record["status"] == "CANCELLED":
                return False
            if record["status"] not in {"QUEUED", "RUNNING"}:
                raise JobConflict("job is no longer publishable")
            record["artifactIds"] = list(artifact_ids)
            record["status"] = "COMPLETED"
            return True

    def mark_running(self, job_id: str) -> bool:
        with self._lock:
            record = self._jobs.get(str(job_id))
            if record is None:
                raise JobNotFound
            if record["status"] == "CANCELLED":
                return False
            if record["status"] != "QUEUED":
                raise JobConflict("job is not queued")
            record["status"] = "RUNNING"
            return True


development_job_adapter = DevelopmentJobAdapter()
