CREATE TABLE "aiJobs" (
    job_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    record_version_id BIGINT NOT NULL REFERENCES "recordVersions" (record_version_id),
    requested_by BIGINT NOT NULL REFERENCES users (user_id),
    task_type VARCHAR(50) NOT NULL CHECK (task_type IN ('OCR', 'EXTRACT', 'SUMMARY')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED')),
    error_code VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ,
    CONSTRAINT ai_jobs_completion_check CHECK (
        (status IN ('QUEUED', 'RUNNING') AND completed_at IS NULL)
        OR (status IN ('COMPLETED', 'FAILED', 'CANCELLED') AND completed_at IS NOT NULL AND completed_at >= created_at)
    )
);
CREATE UNIQUE INDEX ai_jobs_active_unique ON "aiJobs" (record_version_id, requested_by, task_type)
    WHERE status IN ('QUEUED', 'RUNNING');
CREATE INDEX ai_jobs_requester_idx ON "aiJobs" (requested_by);
CREATE INDEX ai_jobs_source_idx ON "aiJobs" (record_version_id);
