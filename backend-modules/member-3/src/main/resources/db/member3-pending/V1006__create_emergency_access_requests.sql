CREATE TABLE "emergencyAccessRequests" (
    request_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    qr_id BIGINT NOT NULL REFERENCES "emergencyQrTokens" (qr_id),
    professional_id BIGINT NOT NULL REFERENCES users (user_id),
    justification TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_by BIGINT REFERENCES users (user_id),
    decided_at TIMESTAMPTZ,
    CONSTRAINT emergency_request_decision_check CHECK (
        (status = 'PENDING' AND decided_by IS NULL AND decided_at IS NULL)
        OR (status IN ('APPROVED', 'REJECTED') AND decided_by IS NOT NULL AND decided_at IS NOT NULL
            AND decided_by <> professional_id AND decided_at >= requested_at)
    )
);

CREATE INDEX emergency_access_requests_qr_idx ON "emergencyAccessRequests" (qr_id);
CREATE INDEX emergency_access_requests_professional_idx ON "emergencyAccessRequests" (professional_id);
CREATE INDEX emergency_access_requests_reviewer_idx ON "emergencyAccessRequests" (decided_by);
