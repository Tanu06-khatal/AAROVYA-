CREATE TABLE "emergencyQrTokens" (
    qr_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    emergency_profile_id BIGINT NOT NULL REFERENCES "emergencyProfiles" (emergency_profile_id),
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL CHECK (status IN ('ACTIVE', 'EXPIRED', 'REVOKED')),
    CONSTRAINT emergency_qr_expiry_check CHECK (expires_at > created_at),
    CONSTRAINT emergency_qr_revocation_check CHECK (
        (status = 'REVOKED' AND revoked_at IS NOT NULL AND revoked_at >= created_at)
        OR (status IN ('ACTIVE', 'EXPIRED') AND revoked_at IS NULL)
    )
);

CREATE INDEX emergency_qr_profile_idx ON "emergencyQrTokens" (emergency_profile_id);

-- The parent lock serializes rotations; this index also prevents duplicate active rows at database level.
CREATE UNIQUE INDEX emergency_qr_one_active_per_profile_idx
    ON "emergencyQrTokens" (emergency_profile_id) WHERE status = 'ACTIVE';
