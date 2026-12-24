-- AAROVYA Backend Member 1
-- Deferred cross-module integration migration
--
-- Dependencies:
-- Member 1: V4__create_delegation_and_consent_tables.sql
-- Member 3: V1001__create_medical_records.sql
--
-- Migration version is provisional until team approval.

ALTER TABLE "consents"
    ADD CONSTRAINT fk_consents_medical_record_patient
    FOREIGN KEY (record_id, patient_id)
    REFERENCES "medicalRecords" (record_id, patient_id)
    ON DELETE RESTRICT
    ON UPDATE RESTRICT;