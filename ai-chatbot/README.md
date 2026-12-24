# AAROVYA AI chatbot

This source package includes the FastAPI chatbot, its local React prototype, the AI database schema and focused Java gateway contract tests.

## Local setup

Create a fresh Python environment and install the dependencies in `requirements.txt`. From this directory, run `python -m unittest discover -s tests -v` to check the gateway contract. Run `python -m app` to start the local FastAPI service on port 8000.

The React prototype uses synthetic records. From `frontend/`, run `npm ci` and `npm run dev`. Its default API URL is `http://127.0.0.1:8000`. For the integrated deployment, the browser must use the Java public API.

## Java gateway configuration

Set `INTERNAL_SERVICE_AUDIENCE` to `aarovya-ai` for the integrated Java gateway. Provision matching values for the following environment variables in the two processes.

| Python | Java |
|---|---|
| `INTERNAL_SERVICE_SECRET` | `AAROVYA_AI_SERVICE_SECRET` |
| `MANIFEST_SIGNING_SECRET` | `AAROVYA_AI_MANIFEST_SECRET` |

Set `AAROVYA_AI_BASE_URL` in Java to the FastAPI internal URL, ending in `/internal/v1`. Set `DATABASE_URL` for Python to a dedicated AI runtime account. PostgreSQL must have pgvector. Apply the AI schema in `db/migration/V1__ai_member_tables.sql` after the Java identity and record migrations. Keep this migration in a separate location from the Java migrations because both repositories use a version 1 migration.

## Integration status

Python accepts the Java job and chat manifest formats, validates their job or conversation binding, and returns the source dependencies Java expects. The targeted tests cover a signature fixture generated with Java, bound scope, empty chat scope and fail-closed job authorization.

The Java backend still needs a live authorization callback for AI-specific consent, scoped private-file transfer, and artifact and message-history readers. FastAPI jobs use a development state adapter. Production requires a durable worker and job recovery. Until those integrations exist, job submission returns HTTP 503 with the default authorization adapter, and private-record processing remains disabled.
