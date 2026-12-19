CREATE TABLE "medicalTimeline" (
    timeline_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL REFERENCES "patientProfiles" (patient_id),
    record_id BIGINT,
    event_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_date TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT medical_timeline_record_patient_fk
        FOREIGN KEY (record_id, patient_id) REFERENCES "medicalRecords" (record_id, patient_id)
);

CREATE INDEX medical_timeline_patient_date_idx ON "medicalTimeline" (patient_id, event_date DESC, timeline_id DESC);
CREATE INDEX medical_timeline_record_idx ON "medicalTimeline" (record_id);
