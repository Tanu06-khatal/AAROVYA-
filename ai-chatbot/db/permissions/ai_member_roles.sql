-- Run once as a database administrator in the target database after applying the AI migration.
-- Set the service account password separately through psql or your credential manager.
CREATE ROLE aarovya_ai_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE
    NOINHERIT NOREPLICATION NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO aarovya_ai_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    "aiArtifacts", "knowledgeSources", "aiChunks", "aiMessages"
    TO aarovya_ai_app;
GRANT USAGE, SELECT ON SEQUENCE
    "aiArtifacts_artifact_id_seq", "knowledgeSources_source_id_seq",
    "aiChunks_chunk_id_seq", "aiMessages_message_id_seq"
    TO aarovya_ai_app;
