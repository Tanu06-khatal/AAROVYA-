
-- AAROVYA Backend Member 1
-- V5: Audit logging and append-only protection

CREATE TABLE "auditLogs" (
    audit_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id BIGINT,
    patient_id BIGINT,
    resource_type VARCHAR(50) NOT NULL,
    resource_id BIGINT,
    action VARCHAR(50) NOT NULL,
    outcome VARCHAR(20) NOT NULL,
    reason TEXT,
    request_id VARCHAR(100) NOT NULL,
    ip_address INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_logs_actor
        FOREIGN KEY (actor_id)
        REFERENCES users (user_id),

    CONSTRAINT fk_audit_logs_patient
        FOREIGN KEY (patient_id)
        REFERENCES "patientProfiles" (patient_id),

    CONSTRAINT chk_audit_logs_outcome
        CHECK (outcome IN ('SUCCESS', 'DENIED'))
);


-- Indexes for audit log retrieval.

CREATE INDEX idx_audit_logs_actor
    ON "auditLogs" (actor_id);

CREATE INDEX idx_audit_logs_patient_created
    ON "auditLogs" (
        patient_id,
        created_at DESC,
        audit_id DESC
    );

CREATE INDEX idx_audit_logs_resource
    ON "auditLogs" (
        resource_type,
        resource_id
    );

CREATE INDEX idx_audit_logs_request_id
    ON "auditLogs" (request_id);

CREATE INDEX idx_audit_logs_created_at
    ON "auditLogs" (created_at DESC);

CREATE INDEX idx_audit_logs_outcome_created
    ON "auditLogs" (
        outcome,
        created_at DESC
    );


-- Prevent modification or deletion of audit records.

CREATE FUNCTION prevent_audit_log_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION
        'Audit logs are append-only. Existing records cannot be modified or deleted.';
END;
$$;

CREATE TRIGGER trg_audit_logs_append_only
    BEFORE UPDATE OR DELETE
    ON "auditLogs"
    FOR EACH ROW
    EXECUTE FUNCTION prevent_audit_log_modification();


-- Prevent truncation of append-only tables.

CREATE TRIGGER trg_audit_logs_prevent_truncate
    BEFORE TRUNCATE
    ON "auditLogs"
    FOR EACH STATEMENT
    EXECUTE FUNCTION prevent_audit_log_modification();

CREATE TRIGGER trg_patient_history_prevent_truncate
    BEFORE TRUNCATE
    ON "patientHistory"
    FOR EACH STATEMENT
    EXECUTE FUNCTION prevent_patient_history_modification();

CREATE TRIGGER trg_consent_events_prevent_truncate
    BEFORE TRUNCATE
    ON "consentEvents"
    FOR EACH STATEMENT
    EXECUTE FUNCTION prevent_consent_event_modification();
