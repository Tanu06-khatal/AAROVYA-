CREATE TABLE "aiConversations" (
    conversation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL REFERENCES "patientProfiles" (patient_id),
    created_by BIGINT NOT NULL REFERENCES users (user_id),
    title VARCHAR(200) NOT NULL,
    language VARCHAR(10) NOT NULL CHECK (language IN ('en', 'hi', 'mr')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX ai_conversations_patient_idx ON "aiConversations" (patient_id);
CREATE INDEX ai_conversations_owner_idx ON "aiConversations" (created_by);
