
-- AAROVYA Backend Member 1
-- V3: Patient management tables

CREATE TABLE "patientProfiles" (
    patient_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(30),
    blood_group VARCHAR(10),
    address TEXT,
    preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    version INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_patient_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES users (user_id),

    CONSTRAINT chk_patient_profiles_language
        CHECK (preferred_language IN ('en', 'hi', 'mr')),

    CONSTRAINT chk_patient_profiles_version
        CHECK (version >= 0)
);


CREATE TABLE "patientHistory" (
    history_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    previous_history_id BIGINT,
    history_type VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date DATE,
    created_by BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_patient_history_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT fk_patient_history_creator
        FOREIGN KEY (created_by)
        REFERENCES users (user_id),

    CONSTRAINT uq_patient_history_patient
        UNIQUE (history_id, patient_id),

    CONSTRAINT uq_patient_history_previous
        UNIQUE (previous_history_id),

    CONSTRAINT fk_patient_history_previous
        FOREIGN KEY (previous_history_id, patient_id)
        REFERENCES "patientHistory" (history_id, patient_id),

    CONSTRAINT chk_patient_history_self_reference
        CHECK (
            previous_history_id IS NULL
            OR previous_history_id <> history_id
        )
);

CREATE INDEX idx_patient_history_patient_created
    ON "patientHistory" (
        patient_id,
        created_at DESC,
        history_id DESC
    );

CREATE INDEX idx_patient_history_creator
    ON "patientHistory" (created_by);


-- Prevent modification or deletion of existing history.
-- Corrections must be inserted as new history entries.

CREATE FUNCTION prevent_patient_history_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Patient history is append-only. Existing entries cannot be modified or deleted.';
END;
$$;

CREATE TRIGGER trg_patient_history_append_only
    BEFORE UPDATE OR DELETE
    ON "patientHistory"
    FOR EACH ROW
    EXECUTE FUNCTION prevent_patient_history_modification();


CREATE TABLE "patientRelationships" (
    relationship_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    guardian_id BIGINT NOT NULL,
    relationship_type VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    verified_by BIGINT,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_patient_relationships_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT fk_patient_relationships_guardian
        FOREIGN KEY (guardian_id)
        REFERENCES users (user_id),

    CONSTRAINT fk_patient_relationships_verifier
        FOREIGN KEY (verified_by)
        REFERENCES users (user_id),

    CONSTRAINT chk_patient_relationships_independent_verification
        CHECK (
            verified_by IS NULL
            OR verified_by <> guardian_id
        ),

    CONSTRAINT chk_patient_relationships_verification
        CHECK (
            status <> 'VERIFIED'
            OR (
                verified_by IS NOT NULL
                AND verified_at IS NOT NULL
            )
        ),

    CONSTRAINT chk_patient_relationships_verification_fields
        CHECK (
            (verified_by IS NULL AND verified_at IS NULL)
            OR
            (verified_by IS NOT NULL AND verified_at IS NOT NULL)
        )
);

CREATE INDEX idx_patient_relationships_patient
    ON "patientRelationships" (patient_id);

CREATE INDEX idx_patient_relationships_guardian
    ON "patientRelationships" (guardian_id);

CREATE INDEX idx_patient_relationships_guardian_status
    ON "patientRelationships" (
        patient_id,
        guardian_id,
        status
    );


CREATE TABLE "emergencyContacts" (
    contact_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    contact_name VARCHAR(150) NOT NULL,
    relationship VARCHAR(50) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    priority INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_emergency_contacts_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT chk_emergency_contacts_priority
        CHECK (priority >= 1)
);

CREATE INDEX idx_emergency_contacts_patient_priority
    ON "emergencyContacts" (
        patient_id,
        priority,
        contact_id
    );
