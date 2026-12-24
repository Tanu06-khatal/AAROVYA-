CREATE TABLE "complaints" (
    complaint_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users (user_id),
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED')),
    resolved_by BIGINT REFERENCES users (user_id),
    resolution TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ,
    CONSTRAINT complaints_resolution_check CHECK (
        (status IN ('OPEN', 'IN_PROGRESS') AND resolved_by IS NULL AND resolution IS NULL AND resolved_at IS NULL)
        OR (status = 'RESOLVED' AND resolved_by IS NOT NULL AND resolution IS NOT NULL
            AND resolved_at IS NOT NULL AND resolved_at >= created_at)
    )
);

CREATE INDEX complaints_user_date_idx ON "complaints" (user_id, created_at DESC, complaint_id DESC);
CREATE INDEX complaints_resolver_idx ON "complaints" (resolved_by);
CREATE INDEX complaints_status_date_idx ON "complaints" (status, created_at DESC, complaint_id DESC);
