
-- AAROVYA Backend Member 1
-- V2: Authentication sessions and factors

CREATE TABLE "authSessions" (
    session_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,

    CONSTRAINT fk_auth_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES users (user_id),

    CONSTRAINT chk_auth_sessions_expiration
        CHECK (expires_at > created_at),

    CONSTRAINT chk_auth_sessions_revocation
        CHECK (
            revoked_at IS NULL
            OR revoked_at >= created_at
        )
);

CREATE INDEX idx_auth_sessions_user
    ON "authSessions" (user_id);

CREATE INDEX idx_auth_sessions_active
    ON "authSessions" (user_id, expires_at)
    WHERE revoked_at IS NULL;


CREATE TABLE "authFactors" (
    factor_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL,
    factor_type VARCHAR(30) NOT NULL,
    secret_encrypted TEXT,
    challenge_hash TEXT,
    expires_at TIMESTAMPTZ,
    verified_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    failed_attempts INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT fk_auth_factors_user
        FOREIGN KEY (user_id)
        REFERENCES users (user_id),

    CONSTRAINT chk_auth_factors_type
        CHECK (factor_type IN (
            'EMAIL_OTP',
            'MFA_SETUP',
            'MFA_LOGIN',
            'PASSWORD_RESET',
            'EMAIL_VERIFICATION'
        )),

    CONSTRAINT chk_auth_factors_status
        CHECK (status IN (
            'PENDING',
            'VERIFIED',
            'USED',
            'REVOKED',
            'LOCKED'
        )),

    CONSTRAINT chk_auth_factors_failed_attempts
        CHECK (failed_attempts BETWEEN 0 AND 5),

    CONSTRAINT chk_auth_factors_pending
        CHECK (
            status <> 'PENDING'
            OR (
                challenge_hash IS NOT NULL
                AND expires_at IS NOT NULL
            )
        ),

    CONSTRAINT chk_auth_factors_verification
        CHECK (
            status NOT IN ('VERIFIED', 'USED')
            OR verified_at IS NOT NULL
        ),

    CONSTRAINT chk_auth_factors_consumed_challenge
        CHECK (
            status NOT IN (
                'VERIFIED',
                'USED',
                'REVOKED',
                'LOCKED'
            )
            OR challenge_hash IS NULL
        )
);

CREATE INDEX idx_auth_factors_user_type_status
    ON "authFactors" (user_id, factor_type, status);

CREATE UNIQUE INDEX uq_auth_factors_pending
    ON "authFactors" (user_id, factor_type)
    WHERE status = 'PENDING';

CREATE UNIQUE INDEX uq_auth_factors_verified
    ON "authFactors" (user_id, factor_type)
    WHERE status = 'VERIFIED';

CREATE UNIQUE INDEX uq_auth_factors_token_challenge
    ON "authFactors" (factor_type, challenge_hash)
    WHERE challenge_hash IS NOT NULL
      AND factor_type IN (
          'PASSWORD_RESET',
          'EMAIL_VERIFICATION'
      );
