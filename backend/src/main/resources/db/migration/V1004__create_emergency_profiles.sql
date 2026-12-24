CREATE TABLE "emergencyProfiles" (
    emergency_profile_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL UNIQUE REFERENCES "patientProfiles" (patient_id),
    blood_group VARCHAR(10),
    allergies TEXT,
    medical_conditions TEXT,
    essential_medications TEXT,
    emergency_notes TEXT,
    version INTEGER NOT NULL DEFAULT 0 CHECK (version >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
