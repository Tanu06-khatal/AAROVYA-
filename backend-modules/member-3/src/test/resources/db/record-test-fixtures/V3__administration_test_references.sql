-- Minimal Member 1/2 reference tables and account state used only by administration tests.
ALTER TABLE users ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';

CREATE TABLE "doctorProfiles" (
    doctor_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users (user_id),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

CREATE TABLE "laboratories" (
    lab_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users (user_id),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

CREATE TABLE "authSessions" (
    session_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users (user_id),
    revoked_at TIMESTAMPTZ
);

INSERT INTO "doctorProfiles" (user_id) VALUES (2), (3), (5);
INSERT INTO "laboratories" (owner_id) VALUES (4), (6);
