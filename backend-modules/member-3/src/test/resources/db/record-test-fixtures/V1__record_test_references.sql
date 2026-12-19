-- Minimal synthetic shared references used only in the isolated test database.
CREATE TABLE users (
    user_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY
);

CREATE TABLE "patientProfiles" (
    patient_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY
);

INSERT INTO users DEFAULT VALUES;
INSERT INTO users DEFAULT VALUES;
INSERT INTO users DEFAULT VALUES;
INSERT INTO "patientProfiles" DEFAULT VALUES;
INSERT INTO "patientProfiles" DEFAULT VALUES;
