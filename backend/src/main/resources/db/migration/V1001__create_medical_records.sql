CREATE TABLE "medicalRecords" (
    record_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL REFERENCES "patientProfiles" (patient_id),
    uploaded_by BIGINT NOT NULL REFERENCES users (user_id),
    title VARCHAR(200) NOT NULL,
    record_type VARCHAR(50) NOT NULL,
    description TEXT,
    record_date DATE NOT NULL,
    source VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT medical_records_record_patient_unique UNIQUE (record_id, patient_id)
);

CREATE INDEX medical_records_patient_date_idx ON "medicalRecords" (patient_id, record_date DESC, record_id DESC);
CREATE INDEX medical_records_uploader_idx ON "medicalRecords" (uploaded_by);
