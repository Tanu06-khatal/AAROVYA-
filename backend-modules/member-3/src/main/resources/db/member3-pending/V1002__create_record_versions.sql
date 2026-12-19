CREATE TABLE "recordVersions" (
    record_version_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    record_id BIGINT NOT NULL REFERENCES "medicalRecords" (record_id),
    version_number INTEGER NOT NULL CHECK (version_number > 0),
    file_name VARCHAR(255) NOT NULL,
    storage_key TEXT NOT NULL UNIQUE,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL CHECK (file_size > 0),
    checksum VARCHAR(64) NOT NULL CHECK (checksum ~ '^[0-9a-f]{64}$'),
    authenticity_status VARCHAR(20) NOT NULL CHECK (authenticity_status IN ('UNVERIFIED', 'VERIFIED', 'REJECTED')),
    created_by BIGINT NOT NULL REFERENCES users (user_id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT record_versions_record_number_unique UNIQUE (record_id, version_number)
);

CREATE INDEX record_versions_creator_idx ON "recordVersions" (created_by);

-- An authenticity review may change only authenticity_status.
CREATE FUNCTION prevent_record_version_content_update() RETURNS TRIGGER AS $$
BEGIN
    IF (NEW.record_version_id, NEW.record_id, NEW.version_number, NEW.file_name, NEW.storage_key,
        NEW.file_type, NEW.file_size, NEW.checksum, NEW.created_by, NEW.created_at)
        IS DISTINCT FROM
       (OLD.record_version_id, OLD.record_id, OLD.version_number, OLD.file_name, OLD.storage_key,
        OLD.file_type, OLD.file_size, OLD.checksum, OLD.created_by, OLD.created_at) THEN
        RAISE EXCEPTION 'Record version content is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER immutable_record_version_content
BEFORE UPDATE ON "recordVersions"
FOR EACH ROW EXECUTE FUNCTION prevent_record_version_content_update();
