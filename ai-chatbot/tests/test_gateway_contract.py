import unittest
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app import safety
from app.api.jobs import router
from app.schemas.internal import ChatRequest, GatewaySourceManifest, JobRequest, SourceDependencies


class GatewayContractTest(unittest.TestCase):
    def setUp(self):
        self.secret = "synthetic-gateway-contract-secret-2026"
        self.service_token = "synthetic-internal-service-token"
        self.addCleanup(patch.stopall)
        patch.object(safety, "MANIFEST_SIGNING_SECRET", self.secret).start()
        patch.object(safety, "INTERNAL_SERVICE_AUDIENCE", "aarovya-ai").start()
        patch("app.api.auth.INTERNAL_SERVICE_SECRET", self.service_token).start()

    def manifest(self, *, binding="JOB:17", include_source=True):
        expiry = (datetime.now(timezone.utc) + timedelta(seconds=60)).isoformat().replace("+00:00", "Z")
        return GatewaySourceManifest(
            patientId="2", recordVersionIds=["9"] if include_source else [],
            expiresAt=expiry, requestId="synthetic-1", audience="aarovya-ai", binding=binding,
            fileReferences=[{"recordVersionId": "9", "reference": "synthetic_reference"}] if include_source else [],
            signature="A" * 43,
        )

    def test_gateway_job_requires_live_owner_authorization(self):
        manifest = self.manifest()
        manifest.signature = safety.sign_manifest(manifest)
        job = JobRequest(jobId="17", taskType="OCR", sourceManifest=manifest, language="en")
        application = FastAPI()
        application.include_router(router)
        with TestClient(application) as client:
            response = client.post("/internal/v1/jobs", json=job.model_dump(mode="json"))
            self.assertEqual(response.status_code, 401)
            response = client.post("/internal/v1/jobs", json=job.model_dump(mode="json"),
                                   headers={"Authorization": f"Bearer {self.service_token}"})
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["detail"]["code"], "SOURCE_AUTHORIZATION_UNAVAILABLE")

    def test_wrong_job_and_chat_bindings_are_rejected(self):
        manifest = self.manifest()
        with self.assertRaises(ValidationError):
            JobRequest(jobId="18", taskType="OCR", sourceManifest=manifest, language="en")
        with self.assertRaises(ValidationError):
            ChatRequest(conversationId="17", message="Synthetic", sourceManifest=manifest,
                        requestId="synthetic-1", language="en")

    def test_chat_manifest_accepts_empty_record_scope(self):
        manifest = self.manifest(binding="CHAT:17:synthetic-1", include_source=False)
        manifest.signature = safety.sign_manifest(manifest)
        request = ChatRequest(conversationId="17", message="Synthetic", sourceManifest=manifest,
                              requestId="synthetic-1", language="en")
        self.assertEqual(safety.validate_manifest(request.sourceManifest, request_id=request.requestId), [])
        self.assertEqual(SourceDependencies(recordVersionIds=[], knowledgeSourceIds=["3"]).model_dump(),
                         {"recordVersionIds": [], "knowledgeSourceIds": ["3"]})

    def test_gateway_signature_matches_java_fixture(self):
        signature = "NdWxBdfJ0oZnJG_4eaMnJjygUcslIw9Q-NFZiitFCX0"
        manifest = self.manifest().model_copy(update={"expiresAt": "2030-01-01T00:00Z"})
        self.assertEqual(safety.sign_manifest(manifest), signature)
