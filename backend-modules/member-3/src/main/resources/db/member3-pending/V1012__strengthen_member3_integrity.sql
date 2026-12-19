-- Provisional forward migration: preserve V1001-V1011 checksums.
ALTER TABLE "recordVersions"
    ADD CONSTRAINT record_versions_file_limit_check CHECK (file_size <= 20971520),
    ADD CONSTRAINT record_versions_file_type_check CHECK (file_type IN ('application/pdf', 'image/png', 'image/jpeg'));

CREATE INDEX ai_jobs_status_date_idx ON "aiJobs" (status, created_at, job_id);
