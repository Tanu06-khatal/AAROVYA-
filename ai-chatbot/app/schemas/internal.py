from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator, model_validator

DecimalId = Annotated[str, StringConstraints(pattern=r"^[1-9][0-9]{0,18}$")]
Language = Literal["en", "hi", "mr"]
TaskType = Literal["OCR", "EXTRACTION", "CLASSIFICATION", "SUMMARY", "TRENDS"]


class ManifestScope(BaseModel):
    model_config = ConfigDict(extra="forbid")

    patientId: DecimalId
    recordVersionIds: list[DecimalId]
    expiresAt: str = Field(min_length=20, max_length=40)
    requestId: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9._-]{1,100}$")]
    audience: str = Field(min_length=1, max_length=100)

    @field_validator("recordVersionIds")
    @classmethod
    def unique_record_versions(cls, value: list[str]) -> list[str]:
        if len(set(value)) != len(value):
            raise ValueError("recordVersionIds must be unique")
        return value


class SourceManifest(ManifestScope):
    recordVersionIds: list[DecimalId] = Field(min_length=1, max_length=50)
    signature: str = Field(pattern=r"^[0-9a-f]{64}$")
    jobId: DecimalId | None = None


class FileReference(BaseModel):
    model_config = ConfigDict(extra="forbid")

    recordVersionId: DecimalId
    reference: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9_-]{8,256}$")]


class GatewaySourceManifest(ManifestScope):
    recordVersionIds: list[DecimalId] = Field(max_length=100)
    expiresAt: str = Field(min_length=17, max_length=40)
    binding: str = Field(pattern=r"^(JOB:[1-9][0-9]{0,18}|CHAT:[1-9][0-9]{0,18}:[A-Za-z0-9._-]{1,100})$")
    fileReferences: list[FileReference] = Field(max_length=100)
    signature: str = Field(pattern=r"^[A-Za-z0-9_-]{43}$")

    @model_validator(mode="after")
    def references_match_versions(self):
        if [item.recordVersionId for item in self.fileReferences] != self.recordVersionIds:
            raise ValueError("File references must match the ordered record versions")
        return self


InternalManifest = SourceManifest | GatewaySourceManifest


class JobRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    jobId: DecimalId
    taskType: TaskType
    sourceManifest: InternalManifest
    language: Language

    @model_validator(mode="after")
    def manifest_is_job_scoped(self):
        manifest = self.sourceManifest
        if isinstance(manifest, GatewaySourceManifest):
            if manifest.binding != f"JOB:{self.jobId}" or len(manifest.recordVersionIds) != 1:
                raise ValueError("The job binding and source must match the job")
        elif manifest.jobId != self.jobId:
            raise ValueError("sourceManifest.jobId must match jobId")
        return self


class JobAccepted(BaseModel):
    jobId: DecimalId
    status: Literal["QUEUED", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"]


class JobStatus(BaseModel):
    jobId: DecimalId
    status: Literal["QUEUED", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"]
    artifactIds: list[DecimalId]
    errorCode: str | None = None


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    conversationId: DecimalId
    message: str = Field(min_length=1, max_length=10_000)
    sourceManifest: InternalManifest
    language: Language
    requestId: str = Field(min_length=1, max_length=100)

    @model_validator(mode="after")
    def manifest_is_turn_scoped(self):
        manifest = self.sourceManifest
        if manifest.requestId != self.requestId:
            raise ValueError("sourceManifest.requestId must match requestId")
        if isinstance(manifest, GatewaySourceManifest) and manifest.binding != f"CHAT:{self.conversationId}:{self.requestId}":
            raise ValueError("The chat binding must match the conversation and request")
        return self


class Citation(BaseModel):
    model_config = ConfigDict(extra="forbid")

    recordVersionId: DecimalId | None = None
    sourceId: DecimalId | None = None
    sourceVersion: str | None = None
    pageNumber: int | None = Field(default=None, gt=0)
    chunkId: DecimalId


class SourceDependencies(BaseModel):
    recordVersionIds: list[DecimalId]
    knowledgeSourceIds: list[DecimalId]


class ChatResponse(BaseModel):
    messageId: DecimalId
    message: str
    citations: list[Citation]
    modelVersion: str
    limitations: list[str]
    requestId: str
    sourceDependencies: SourceDependencies


class IndexInvalidateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sourceVersionIds: list[DecimalId] = Field(min_length=1, max_length=500)
    requestId: str = Field(min_length=1, max_length=100)
    reason: str = Field(min_length=1, max_length=300)


class IndexInvalidateResponse(BaseModel):
    operationId: str
    status: Literal["COMPLETED"]
    requestId: str


class JobCancelResponse(BaseModel):
    jobId: DecimalId
    status: Literal["CANCELLED"]


class InternalError(BaseModel):
    code: str
    message: str
    requestId: str
    retryable: bool = False
