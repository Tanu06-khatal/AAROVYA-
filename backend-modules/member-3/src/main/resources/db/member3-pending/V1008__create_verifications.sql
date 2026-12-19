CREATE TABLE "verifications" (
    verification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_id BIGINT REFERENCES "doctorProfiles" (doctor_id),
    lab_id BIGINT REFERENCES "laboratories" (lab_id),
    document_storage_key TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    reviewed_by BIGINT REFERENCES users (user_id),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMPTZ,
    CONSTRAINT verification_exactly_one_target CHECK ((doctor_id IS NOT NULL) <> (lab_id IS NOT NULL)),
    CONSTRAINT verification_review_check CHECK (
        (status = 'PENDING' AND reviewed_by IS NULL AND reviewed_at IS NULL AND remarks IS NULL)
        OR (status IN ('APPROVED', 'REJECTED') AND reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL
            AND reviewed_at >= created_at AND remarks IS NOT NULL)
    )
);

CREATE INDEX verifications_doctor_idx ON "verifications" (doctor_id);
CREATE INDEX verifications_lab_idx ON "verifications" (lab_id);
CREATE INDEX verifications_reviewer_idx ON "verifications" (reviewed_by);
CREATE INDEX verifications_status_date_idx ON "verifications" (status, created_at DESC, verification_id DESC);

CREATE UNIQUE INDEX verifications_one_pending_doctor_idx ON "verifications" (doctor_id)
    WHERE status = 'PENDING' AND doctor_id IS NOT NULL;
CREATE UNIQUE INDEX verifications_one_pending_lab_idx ON "verifications" (lab_id)
    WHERE status = 'PENDING' AND lab_id IS NOT NULL;
