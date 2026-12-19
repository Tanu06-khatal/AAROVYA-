CREATE TABLE "emergencyAccessGrants" (
    grant_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id BIGINT NOT NULL UNIQUE REFERENCES "emergencyAccessRequests" (request_id),
    valid_from TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    reviewed_by BIGINT REFERENCES users (user_id),
    reviewed_at TIMESTAMPTZ,
    review_outcome VARCHAR(30),
    CONSTRAINT emergency_grant_expiry_check CHECK (expires_at > valid_from),
    CONSTRAINT emergency_grant_revocation_check CHECK (revoked_at IS NULL OR revoked_at >= valid_from),
    CONSTRAINT emergency_grant_review_check CHECK (
        (reviewed_by IS NULL AND reviewed_at IS NULL AND review_outcome IS NULL)
        OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL AND review_outcome IS NOT NULL
            AND reviewed_at >= valid_from AND btrim(review_outcome) <> '')
    )
);

CREATE INDEX emergency_access_grants_reviewer_idx ON "emergencyAccessGrants" (reviewed_by);
