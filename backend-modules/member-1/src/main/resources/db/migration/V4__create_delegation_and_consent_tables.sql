
-- AAROVYA Backend Member 1
-- V4: Delegation and consent management

CREATE TABLE "delegations" (
    delegation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    delegate_id BIGINT NOT NULL,
    permissions JSONB NOT NULL,
    valid_from TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_by BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT fk_delegations_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT fk_delegations_delegate
        FOREIGN KEY (delegate_id)
        REFERENCES users (user_id),

    CONSTRAINT fk_delegations_creator
        FOREIGN KEY (created_by)
        REFERENCES users (user_id),

    CONSTRAINT chk_delegations_status
        CHECK (status IN ('ACTIVE', 'REVOKED')),

    CONSTRAINT chk_delegations_validity
        CHECK (expires_at > valid_from),

    CONSTRAINT chk_delegations_permissions
        CHECK (
            jsonb_typeof(permissions) = 'array'
            AND permissions <> '[]'::JSONB
            AND permissions <@ '[
                "VIEW_PROFILE",
                "VIEW_HISTORY",
                "ADD_HISTORY",
                "VIEW_EMERGENCY_CONTACTS",
                "MANAGE_EMERGENCY_CONTACTS"
            ]'::JSONB
        ),

    CONSTRAINT chk_delegations_revocation
        CHECK (
            (status = 'ACTIVE' AND revoked_at IS NULL)
            OR
            (status = 'REVOKED' AND revoked_at IS NOT NULL)
        )
);

CREATE INDEX idx_delegations_patient
    ON "delegations" (patient_id);

CREATE INDEX idx_delegations_delegate
    ON "delegations" (delegate_id);

CREATE INDEX idx_delegations_creator
    ON "delegations" (created_by);

CREATE INDEX idx_delegations_active
    ON "delegations" (
        patient_id,
        delegate_id,
        valid_from,
        expires_at
    )
    WHERE status = 'ACTIVE'
      AND revoked_at IS NULL;


CREATE TABLE "consents" (
    consent_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    record_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    granted_by BIGINT NOT NULL,
    purpose VARCHAR(300) NOT NULL,
    permissions JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    granted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    revoked_reason TEXT,

    CONSTRAINT fk_consents_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT fk_consents_recipient
        FOREIGN KEY (recipient_id)
        REFERENCES users (user_id),

    CONSTRAINT fk_consents_grantor
        FOREIGN KEY (granted_by)
        REFERENCES users (user_id),

    CONSTRAINT chk_consents_record_id
        CHECK (record_id > 0),

    CONSTRAINT chk_consents_status
        CHECK (status IN ('ACTIVE', 'REVOKED')),

    CONSTRAINT chk_consents_expiration
        CHECK (expires_at > granted_at),

    CONSTRAINT chk_consents_permissions
        CHECK (
            jsonb_typeof(permissions) = 'array'
            AND permissions <> '[]'::JSONB
            AND permissions <@ '[
                "VIEW_RECORD",
                "DOWNLOAD_RECORD"
            ]'::JSONB
        ),

    CONSTRAINT chk_consents_revocation
        CHECK (
            (
                status = 'ACTIVE'
                AND revoked_at IS NULL
                AND revoked_reason IS NULL
            )
            OR
            (
                status = 'REVOKED'
                AND revoked_at IS NOT NULL
            )
        ),

    CONSTRAINT chk_consents_revocation_time
        CHECK (
            revoked_at IS NULL
            OR revoked_at >= granted_at
        )
);

-- The medical record foreign key will be added
-- after Backend Member 3's medicalRecords migration.

CREATE INDEX idx_consents_patient
    ON "consents" (patient_id);

CREATE INDEX idx_consents_record
    ON "consents" (record_id);

CREATE INDEX idx_consents_recipient
    ON "consents" (recipient_id);

CREATE INDEX idx_consents_grantor
    ON "consents" (granted_by);

CREATE INDEX idx_consents_active
    ON "consents" (
        patient_id,
        record_id,
        recipient_id,
        expires_at
    )
    WHERE status = 'ACTIVE'
      AND revoked_at IS NULL;


CREATE TABLE "consentEvents" (
    consent_event_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    consent_id BIGINT NOT NULL,
    actor_id BIGINT NOT NULL,
    action VARCHAR(30) NOT NULL,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_consent_events_consent
        FOREIGN KEY (consent_id)
        REFERENCES "consents" (consent_id),

    CONSTRAINT fk_consent_events_actor
        FOREIGN KEY (actor_id)
        REFERENCES users (user_id),

    CONSTRAINT chk_consent_events_action
        CHECK (action IN ('GRANTED', 'REVOKED'))
);

CREATE INDEX idx_consent_events_consent_created
    ON "consentEvents" (
        consent_id,
        created_at DESC,
        consent_event_id DESC
    );

CREATE INDEX idx_consent_events_actor
    ON "consentEvents" (actor_id);


-- Prevent modification or deletion of consent events.

CREATE FUNCTION prevent_consent_event_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Consent events are append-only. Existing events cannot be modified or deleted.';
END;
$$;

CREATE TRIGGER trg_consent_events_append_only
    BEFORE UPDATE OR DELETE
    ON "consentEvents"
    FOR EACH ROW
    EXECUTE FUNCTION prevent_consent_event_modification();
