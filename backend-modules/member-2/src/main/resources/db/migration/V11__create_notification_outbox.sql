-- Business events and their notification requests commit together.
-- A pending row is deleted only when its notification commits successfully.
CREATE TABLE notification_outbox (
    event_id UUID PRIMARY KEY,
    recipient_id BIGINT NOT NULL CHECK (recipient_id > 0),
    title VARCHAR(200) NOT NULL,
    message VARCHAR(2000) NOT NULL,
    notification_type VARCHAR(30) NOT NULL CHECK (notification_type IN (
        'APPOINTMENT', 'CONSULTATION', 'PRESCRIPTION', 'LAB_BOOKING',
        'LAB_RESULT', 'MEDICATION_REMINDER', 'GENERAL'
    )),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    retry_after TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0)
);

CREATE INDEX idx_notification_outbox_retry
    ON notification_outbox (retry_after, created_at, event_id);
