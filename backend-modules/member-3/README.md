# AAROVYA Backend

Backend Member 3 implementation through Phase 7, using Java 21, Maven, Spring Boot 3.5.5 and PostgreSQL 13.

## Eclipse JEE setup

1. Configure JDK 21 under Window > Preferences > Java > Installed JREs.
2. Select File > Import > Maven > Existing Maven Projects.
3. Select the `aarovya_backend` directory containing `pom.xml`.
4. Select the project and finish the import. Maven resolves the project's dependencies.

## Database configuration

Set the following environment variables in your local environment or Eclipse run configuration.

| Environment variable | Value |
| --- | --- |
| `AAROVYA_DB_URL` | Optional. Defaults to `jdbc:postgresql://localhost:5432/aarovya_db`. |
| `AAROVYA_DB_USERNAME` | Your PostgreSQL username. |
| `AAROVYA_DB_PASSWORD` | Your PostgreSQL password. |
| `AAROVYA_FLYWAY_ENABLED` | Leave `false` until migration numbering is agreed and migrations are approved. |
| `AAROVYA_STORAGE_ROOT` | Optional private directory, defaulting to `.aarovya/private-files` under the current user's home directory. |
| `AAROVYA_EMERGENCY_QR_MAX_LIFETIME` | Approved maximum QR duration in ISO-8601 duration format. No default until team approval. |
| `AAROVYA_EMERGENCY_GRANT_MAX_LIFETIME` | ISO-8601 duration. Defaults to the proposed `PT15M` (15 minutes) pending team approval. |

In Eclipse, use Run Configurations > Java Application > Environment to set the variables before running the application. Avoid storing database credentials in Git.

Flyway is configured for the `public` schema and Hibernate uses `ddl-auto=validate`. The eleven Phase 2–7 scripts and one forward integrity correction have provisional version numbers and are deliberately outside the active production migration directory. The full application requires the shared database schema and will validate it at startup.

## Phase 2: Medical Record Management

The `record` package contains `MedicalRecordController`, `MedicalRecordService`, two JPA entities and repositories, DTOs, enums, `PrivateFileStorage`, three integration contracts and temporary record-specific error mapping.

All routes have the `/api/v1` prefix.

| Method | Path | Success | Request |
| --- | --- | --- | --- |
| POST | `/patients/{id}/records` | 201 | Multipart `file`, `title`, `recordType`, `recordDate` (ISO date), `source`, optional `description` |
| GET | `/patients/{id}/records` | 200 | Optional `page`, `size`, `recordType` |
| GET | `/records/{id}` | 200 | Authorized record metadata |
| GET | `/records/{id}/versions` | 200 | Optional `page`, `size` |
| POST | `/records/{id}/versions` | 201 | Multipart `file` |
| GET | `/record-versions/{id}/download` | 200 | Binary attachment, explicit download permission |
| POST | `/records/{id}/share` | 201 | `recipientId`, `purpose`, `permissions`, `expiresAt` |
| POST | `/records/{id}/authenticity-reviews` | 200 | `recordVersionId`, `decision`, `reason` |

List defaults are page 0, size 20 (maximum 100). The JSON response has `data` and `meta`, with a request ID and paging metadata when applicable. Binary downloads have a private attachment response and no JSON envelope. Storage keys are internal. `recordType` and `source` are validated strings because the specification does not define an exhaustive enum. Example values in the collection are illustrative.

### Record workflow

1. Authenticate the actor and ask the shared authorization adapter whether the operation is permitted.
2. Validate a non-empty PDF, PNG or JPEG, matching its MIME type and signature, with a 20 MiB limit on both reported and actual bytes.
3. Store under a random UUID in the private directory while calculating SHA-256. The original filename is sanitized and stored as metadata.
4. Require an approved scanner to report the file clean, then persist the record and immutable version, create the timeline event and audit the operation in the transaction.
5. On rollback, remove the staged file. Version uploads lock the parent record row while allocating the next version; a database unique constraint provides additional protection.
6. Authorize every metadata or download request against current scope. List filtering happens before paging and counts. Download streams are served by the backend with `Cache-Control: no-store`.

Configure the storage root outside publicly served directories and with restricted filesystem access. If filesystem deletion fails or the application crashes during a write, reconcile orphan files with the `storage_key` values in `recordVersions` and `document_storage_key` values in `verifications` while upload activity is stopped. Unknown commit outcomes require reconciliation. Automatic crash reconciliation remains pending.

## Phase 3 - Medical Timeline

The `timeline` package contains `MedicalTimeline`, `MedicalTimelineRepository`, `MedicalTimelineService`, `MedicalTimelineController`, `TimelineResponse` and the record event types `RECORD_UPLOADED` and `RECORD_VERSION_UPLOADED`.

| Method | Path | Success | Request |
| --- | --- | --- | --- |
| GET | `/api/v1/patients/{id}/timeline` | 200 | Optional `page`, `size`, `from`, `to` |

Example request:

```text
GET /api/v1/patients/1/timeline?page=0&size=20&from=2026-12-01&to=2026-12-31
```

`from` and `to` are optional ISO calendar dates (`yyyy-MM-dd`, UTC). Both provided dates are inclusive. Either or both bounds may be supplied. Timeline events are sorted newest first by `eventDate`, with descending `timelineId` as a stable tie breaker. The response uses the common `data` and `meta` envelope; the page defaults to 0, size to 20, maximum size to 100.

### Timeline workflow

1. `MedicalRecordService` invokes the existing `RecordTimeline.recordEvent(...)` contract after creating a record or new version.
2. `MedicalTimelineService` requires the existing record transaction, checks the referenced record, patient and version, and writes the timeline event. Initial upload event dates use the record date at UTC midnight. New version events use the version creation timestamp. A record operation failure rolls back both the record and timeline changes; the private file cleanup follows the record transaction.
3. Timeline reads require the shared `TIMELINE_READ` patient scope, limited to authorized patients, verified guardians and verified doctors. Each record-linked event also requires current record read permission. Filtering occurs before pagination and total counts so restricted events are concealed.
4. `createClinicalEvent(patientId, recordId, eventType, title, description, eventDate)` is an internal service method for Member 2. The caller must authenticate and authorize its own clinical operation, call within its business transaction and handle duplicate clinical requests. Record IDs are optional, but linked records must match the patient. Clinical events require the shared adapter's patient-specific source permission before they appear on a timeline, even if they are linked to a record.

The specification has no additional source ID or version ID column on `medicalTimeline`. The source version is checked during record event creation but not persisted separately. The future clinical event taxonomy, source visibility mapping and retry/deduplication policy need agreement with Member 2. The default clinical event visibility check denies access until that scope is supplied.

The record and timeline controllers reuse the same response-envelope and request-ID functions in `common/web/ApiResponses` and the temporary shared error handler. Positive live API access requires Member 1's real security and authorization implementation.

## Phase 4 - Emergency Profile and QR

The `emergency` package includes `EmergencyProfile`, `EmergencyQrToken`, their repositories, `EmergencyProfileService`, `EmergencyQrService`, the two controllers, request/response DTOs, `EmergencyQrStatus`, a shared emergency authorization component and `EmergencyQrCodec`. ZXing Core 3.5.3 writes the QR matrix; Java ImageIO renders the PNG image. The existing common response and temporary error handling are reused.

| Method | Path | Success | Request |
| --- | --- | --- | --- |
| GET | `/api/v1/patients/{id}/emergency-profile` | 200 | Patient owner or authorized verified guardian |
| PUT | `/api/v1/patients/{id}/emergency-profile` | 200 | Optional `bloodGroup`, `allergies`, `medicalConditions`, `essentialMedications`, `emergencyNotes`; supply current `version` for updates |
| POST | `/api/v1/patients/{id}/emergency-qr` | 201 | `expiresAt` (ISO offset timestamp); patient owner only |
| POST | `/api/v1/emergency-qr/{id}/revoke` | 204 | QR ID; patient owner only |

### Emergency profile

The patient FK is unique, protecting against duplicate profile creation even when requests are concurrent. Create a profile with `PUT` and omit `version` (or send null). `GET` returns 404 before a profile is created. Hibernate initializes the version at 0. To update, send the current version from the latest profile response. PUT replaces the optional profile fields; omitted fields become null. Stale, missing update or concurrent versions return 409. The profile DTO contains only its identifiers, minimum emergency fields, version and update time, and successful reads and writes use `Cache-Control: no-store`.

The specification defines blood group as an optional string up to 10 characters; no new blood-group catalog was introduced. Optional text fields use PostgreSQL TEXT. Blank blood-group values and embedded null characters are rejected.

### Emergency QR workflow

1. Require patient ownership through Member 1 authorization and require an existing emergency profile.
2. Validate the requested future expiry against the configured maximum lifetime. QR generation returns 503 when the lifetime configuration is absent or invalid. The team has yet to approve an actual production lifetime; the value `PT2H` is used only by the synthetic tests.
3. Lock the profile row. On rotation, invalidate the previous active token (mark it `REVOKED` or `EXPIRED` based on its timestamp) and invoke the Phase 5 grant revocation contract. A partial unique index on the profile for `ACTIVE` rows enforces at most one active token even if a caller bypasses the service.
4. Generate a random 32-byte token using `SecureRandom` and URL-safe Base64. Persist its SHA-256 hash only. The PNG QR code encodes just the opaque token, with no patient ID or emergency profile data. Respond with `qrId`, `qrImageBase64` and `expiresAt`; the QR response is marked `Cache-Control: no-store`.
5. On owner revocation, acquire the same profile lock, mark the selected token revoked, invoke the grant revocation hook and audit. Repeated revocation of an already revoked token returns 204. Phase 5 implements the grant hook in the same QR transaction. Missing or failed grant revocation blocks incomplete invalidation.

`findActiveQrId(rawToken)` is an internal lookup. It matches the token hash, active status, absence of revocation and actual current expiry. An elapsed QR cannot resolve even if its status is still `ACTIVE`. Phase 5 resolves the QR ID by hash and validates the current token after locking the profile, so concurrent rotation cannot create an approved grant for an invalid QR. There is no public unauthenticated scan endpoint.

No raw QR token, QR image or emergency medical data is deliberately written to application logs. Use synthetic values when using Postman or recording test results. The QR image contains the access token and should be treated as private by the client.

## Phase 5 - Emergency Access Management

The `emergency` package now also contains `EmergencyAccessRequest`, `EmergencyAccessGrant`, their repositories, `EmergencyAccessService`, `EmergencyAccessController`, operation-specific DTOs and `EmergencyRequestStatus`.

| Method | Path | Success | Request / access |
| --- | --- | --- | --- |
| POST | `/api/v1/emergency-access/requests` | 201 | `token`, `justification`; active verified doctor with current MFA |
| POST | `/api/v1/emergency-access/requests/{id}/authorize` | 200 | `decision` (`APPROVED` or `REJECTED`), `reason`; independent scoped admin with MFA |
| GET | `/api/v1/emergency-access/grants/{id}/profile` | 200 | Grant ID; exact requesting doctor with current verification and MFA |
| GET | `/api/v1/patients/{id}/emergency-access-history` | 200 | Optional `page`, `size`; patient owner or authorized verified guardian |
| POST | `/api/v1/emergency-access/{id}/reviews` | 200 | Grant ID, `decision`, `notes`; independent scoped admin with MFA |

### Request, approval and grant reads

1. Authenticate the doctor using Member 1's current actor identity, current-session MFA, active doctor role/account status and Member 2's professional verification. The request contains the opaque QR token and a nonblank justification (a minimum of 10 trimmed characters is proposed). The service hashes the token, resolves and locks its profile, and checks actual QR status and expiry again. It creates a `PENDING` request with the actor as professional. The response contains only request ID, status and request time.
2. An MFA-authenticated scoped administrator can decide a pending request once and may never decide their own request. The approving transaction locks the parent emergency profile before loading the request and QR. A rejected request creates no grant, including when its QR is no longer valid.
3. Approval rechecks the requester's current active/verified doctor status and the QR validity. The grant expires at the earlier of its configured maximum duration and the QR expiry. The database unique constraint permits at most one grant for a request. An approval returns decision metadata and the grant ID/validity window. No medical information appears in either request or decision responses.
4. Each grant read checks current doctor verification/account status and MFA, exact requester ID, approved request, elapsed time, revoked grant, and actual active/unexpired QR. The `EmergencyProfileResponse` contains only blood group, allergies, conditions, essential medications and emergency notes on this route. Profile identifiers, version and update metadata are omitted. There is no grant-based write operation.
5. The same parent-profile database lock is acquired by QR rotation/revocation, approval and grant reads. Whichever transaction commits first establishes the state for the next one. An approval following revocation is denied, or a grant approved before revocation is revoked in the revoking transaction. `EmergencyAccessService` implements `EmergencyGrantRevocation` and requires an existing transaction for the hook.

### Oversight and access history

An MFA-authenticated scoped administrator other than the requesting doctor or deciding administrator can review an issued grant, including an expired/revoked grant. The schema stores one review with reviewer, time and outcome. A second review conflicts. Review outcome codes are not enumerated by the PDF, so the supplied nonblank decision (up to 30 characters) is stored and the team must agree on the allowed values. The reason for the authorization decision and review notes go to the shared audit adapter for redaction and persistence; no extra columns, audit table or clinical content are added to the emergency response. No raw QR tokens or medical data are directly logged.

History delegates to Member 1's shared audit service, using the verified patient scope and requested pagination (default page 0, size 20, maximum 100). The adapter must filter emergency access and QR audit actions by patient before counting or paging, and return the redacted `AuditLogResponse` contract. IP addresses and audit reasons are excluded from this response. A missing or incorrectly scoped page fails closed.

The PDF does not define a doctor-facing polling endpoint or notification for delivering the approved grant ID to the requester. The administrator receives the grant ID on approval. Agree on an authenticated delivery mechanism with the frontend/Member 2 notification service before live integration. No additional public API is included here. The team must also finalize the proposed grant lifetime, review outcome codes, justification policy and QR/request rate limits. Grant reads always enforce the approved QR lifetime and current timestamps.

## Phase 6 - Administration

The `admin` package contains the verification and complaint entities/repositories, their services/controllers and `AdminService`/`AdminController`. Shared identity, professional profiles, account status, session revocation and audit data remain Member 1 or Member 2 responsibilities. No additional production dependencies or shared entities were introduced.

| Method | Path | Success | Request / access |
| --- | --- | --- | --- |
| POST | `/api/v1/verifications` | 201 | Multipart `evidence` and exactly one `doctorId` or `labId`, eligible professional owner |
| GET | `/api/v1/admin/verifications` | 200 | Optional `page`, `size`, `status`, scoped admin with MFA |
| POST | `/api/v1/admin/verifications/{id}/decision` | 200 | `decision` (`APPROVED` or `REJECTED`), `reason` |
| POST | `/api/v1/complaints` | 201 | `subject`, `description`, authenticated reporter |
| GET | `/api/v1/complaints` | 200 | Optional `page`, `size`, reporter's own complaints |
| GET | `/api/v1/admin/complaints` | 200 | Optional `page`, `size`, `status`, scoped admin with MFA |
| POST | `/api/v1/admin/complaints/{id}/decision` | 200 | `status`, `resolution`, scoped admin with MFA |
| GET | `/api/v1/admin/accounts` | 200 | Optional `page`, `size`, `status`, scoped admin with MFA |
| PATCH | `/api/v1/admin/accounts/{id}` | 200 | `status`, `reason`, target-specific authorization and MFA |
| GET | `/api/v1/admin/audit-events` | 200 | Optional `page`, `size`, `action`, scoped redacted audit |
| GET | `/api/v1/admin/dashboard` | 200 | Scoped aggregate nonclinical counts |

### Verification workflow

1. Validate exactly one professional target and use the current authenticated actor. Member 1's `maySubmitVerification` checks the current active doctor/lab account role and permits eligible pending professionals. Member 2's `ProfessionalVerificationIntegration` locks the selected professional row, supplies its owner ID and determines onboarding eligibility. The actor must be that owner.
2. Allow one pending application per professional at a time. The target lock and partial unique indexes prevent concurrent duplicate pending applications. Reapplication eligibility after a final decision is delegated to Member 2. A successful eligible submission updates the target profile to `PENDING` in the same transaction.
3. Reuse `PrivateFileStorage.storeAndScan` for evidence validation, actual scanner integration, 20 MiB size limit, private random keys and transaction rollback cleanup. The evidence key is only stored internally and excluded from every verification response. Missing scanner integration returns 503 before storing any evidence.
4. A scoped administrator with current MFA can make a final decision on a pending verification. Lock the verification and the corresponding professional row, deny decisions by its owner, record reviewer/remarks/time, update the professional status and audit within the same transaction. Repeated or invalid transitions fail. Member 2 must join this Spring transaction using its actual profile repository.

The PDF does not supply an evidence-view/download endpoint. Evidence remains private, and the team must agree on an authenticated reviewer evidence-delivery workflow before end-to-end document review. No storage keys or extra APIs are exposed. The verification table has no separate applicant ID. Member 2's specified doctor/user and laboratory/owner relationships supply the ownership check. If ownership transfer is introduced, preserve the original applicant identity through the agreed audit workflow to maintain independent review.

### Complaint workflow

The service takes the reporter from the authenticated actor. The own-complaints query filters by the actor before pagination. Scoped admin list results are individually authorized before determining page contents and totals.

Proposed transitions are `OPEN -> IN_PROGRESS`, `OPEN -> RESOLVED` and `IN_PROGRESS -> RESOLVED`. `RESOLVED` is terminal. Both decision paths require resolution/progress text. An in-progress decision records progress through the redacting audit adapter, while a resolution stores resolution text, responsible administrator and resolution timestamp. The complaint row is locked during decisions.

### Account management, audit and dashboard

`AdminAuthorization` reuses current actor, MFA and audit integration. Member 1 implements `mayAdminister` with operation-level and resource-specific scope. A null resource ID checks the operation scope. A resource ID checks the particular verification, complaint, account or audit item.

`AdminIntegration` is a contract into Member 1. Account and audit lists must be scope-filtered and status/action-filtered before pagination. The service rejects a returned page containing data outside the requested scope. The account DTO uses nonclinical user metadata and roles. Audit DTOs exclude free-text reasons, IP addresses and patient identity on the admin route. The shared adapter is responsible for redacting sensitive metadata. No passwords, hashes, credentials, raw tokens or clinical content are included.

For account changes, Member 1 must acquire a database row lock within the caller's transaction. The service checks the exact target, target roles, desired status and privilege policy through the shared adapter after locking. It updates the status and revokes all sessions on suspension, with audit in the same transaction. Member 1's real JWT/session guard must check that the actor is active on every protected request. The isolated tests simulate this check and session revocation. Actual protected-access denial after suspension still requires the shared authentication integration.

The proposed dashboard DTO has total, active, inactive and suspended account counts supplied by Member 1, plus pending/approved/rejected verification and open/in-progress/resolved complaint counts based on the current aggregate scope. Dashboard access includes checks for `DASHBOARD_VERIFICATIONS` and `DASHBOARD_COMPLAINTS` category scope and for their individual resources. Missing or inconsistent account aggregates return 503. The local queries count scoped rows; they do not assume missing data is zero. Final dashboard fields, privilege policy, professional reapplication eligibility and protected evidence delivery need team agreement.


## Phase 7 - Java AI Gateway

The `ai` package contains `AiGatewayController`, `AiGatewayService`, `AiClient` (Spring RestClient), `AiSourceManifestService`, the two JPA entities and repositories, request/response DTOs, internal DTOs and read/handoff contracts. The existing Maven dependencies are sufficient.

| Method | Path (prefix `/api/v1`) | Success | Request |
| --- | --- | --- | --- |
| POST | `/records/{id}/ai-processings` | 202 | recordVersionId, taskType, language |
| GET | `/ai-jobs/{id}` | 200 | Requester and current source scope |
| GET | `/records/{id}/ai-artifacts` | 200 | page, size |
| POST | `/ai-conversations` | 201 | patientId, title, language |
| POST | `/ai-conversations/{id}/messages` | 200 | message, recordVersionIds |
| GET | `/ai-conversations/{id}/messages` | 200 | page, size |
| DELETE | `/ai-conversations/{id}` | 204 | Archive |

Public languages are `en`, `hi`, `mr`. Tasks are `OCR`, `EXTRACT`, `SUMMARY`. Public EXTRACT is provisionally mapped to the AI member's internal EXTRACTION. Page defaults are 0 and 20, size maximum 100. Results use the existing data/meta envelope.

### Job submission and polling

1. Check the authenticated actor, P/G/D patient scope and AI-specific current record consent. Verify the selected version belongs to the requested record.
2. Verify the internal client and source handoff are configured. In a short transaction, lock the parent record, recheck permission, create one QUEUED row and commit before dispatch. An active partial unique index also prevents concurrent duplicate requests for the same version/requester/task.
3. Prepare an authenticated short-lived manifest for the selected version, then recheck scope before dispatch. FastAPI receives the persisted Java job ID as a decimal string. A definite internal HTTP rejection is recorded in a committed FAILED job with a terminal timestamp (429 for rate limiting, 409 for internal conflict, safe 503 for other explicit 4xx); the active tuple is released. An HTTP timeout, network failure, 5xx or malformed acceptance is uncertain, so keep QUEUED with AI_DISPATCH_UNCONFIRMED and return the existing job identity. Poll the same identity via GET; the gateway does not automatically repeat POST. A second active tuple returns 409. The public specification has no idempotency key or durable language column, so exact payload comparison across retries, a reliable outbox/recovery mechanism and a team-approved restart/redispatch policy remain open.
4. Poll only nonterminal jobs after verifying the original requester and source permission. Use a short locked transaction to reconcile status. Stale QUEUED observations cannot overwrite RUNNING and terminal states are immutable. Store only a generic safe processing error code. Recheck current consent before disclosure.
5. Artifact pages are filtered to completed jobs for the authorized record via the read-only adapter. A revoked source blocks disclosure. AI-owned artifact content and timestamps come from the shared AI adapter.

### Conversations

Only the creating actor with current P/G/D patient scope can read, message or archive the conversation. Each selected version must belong to the conversation's patient and pass current AI consent. An empty selected list allows approved educational knowledge. The proposed limits are 10,000 message characters and at most 100 distinct selected versions per turn, pending payload-limit agreement.

For each turn the gateway prepares a signed manifest, checks current scope before calling chat, then checks again before returning the answer. AI must return complete selected-version and knowledge dependencies including uncited context. A response with missing or inconsistent dependencies is unavailable or denied. Knowledge dependencies must refer to currently approved sources. Historical messages are checked individually against complete stored dependency metadata with current record/knowledge permission, and missing or revoked dependencies are suppressed before paging and totals. The AI adapter must persist dependency metadata for both user and assistant messages. It must constrain retrieval to the current manifest and approved knowledge, and must also enforce history authorization at prompt construction. Archival changes status to ARCHIVED and blocks subsequent messaging/history.

### Internal FastAPI integration

All six internal operations are implemented in `AiClient` under the configurable base URL. POST /jobs, GET /jobs/{id}, POST /jobs/{id}/cancel, POST /chat, POST /indexes/invalidate and GET /health. No additional public API is introduced. Cancel and invalidate are internal client methods, ready for an agreed lifecycle workflow.

| Variable | Purpose |
| --- | --- |
| `AAROVYA_AI_BASE_URL` | Defaults to `http://127.0.0.1:8000/internal/v1`. Use HTTPS outside loopback. |
| `AAROVYA_AI_SERVICE_SECRET` | Rotated service credential, proposed Bearer header. No default. |
| `AAROVYA_AI_CONNECT_TIMEOUT` | ISO-8601 duration, default PT3S. |
| `AAROVYA_AI_READ_TIMEOUT` | ISO-8601 duration, default PT15S. |
| `AAROVYA_AI_MANIFEST_SECRET` | Separate HMAC signing key of at least 32 UTF-8 bytes. No default. |
| `AAROVYA_AI_MANIFEST_TTL_SECONDS` | Default 120, permitted range 1-300, pending team policy. |

The client uses string IDs in internal JSON, validates response status and shape, and maps failures to safe shared errors. Requests never forward a client bearer token or accept a client file URL. Redirects are disabled. Configure credentials only in the runtime environment.

The proposed manifest includes patientId, recordVersionIds, expiresAt, requestId, audience (aarovya-ai), binding (JOB:<jobId> or CHAT:<conversationId>:<requestId>), fileReferences (recordVersionId and opaque reference) and signature. HMAC-SHA256, Base64 URL encoding without padding, signs the UTF-8 newline-separated audience, binding, patientId, requestId, expiresAt followed by ordered recordVersionId:reference lines. This is a provisional wire contract requiring AI-member agreement. The handoff adapter receives private paths internally and must issue scoped references, enforce expiry, correct service audience/binding, current authorization at redemption, and expiry/revocation/single-use policy. It must never expose a private path or storage key. No production handoff adapter exists yet.

AI-member response metadata still needs agreement, specifically sourceDependencies containing recordVersionIds and knowledgeSourceIds (both lists of decimal strings), artifact/message read contracts, health embeddingReady, signature validation, credential transport and error mapping. AI processing, storage of AI-owned artifacts/chunks/knowledge/messages, actual file transfer, OCR, AI models, embeddings, RAG, cancellation/invalidation lifecycle triggers, consent propagation, retention, durable job recovery and AI rate-limiting policy remain shared integration work. No credentials or external AI provider are needed for the synthetic tests.

| Integration contract | Required implementation |
| --- | --- |
| `RecordIntegration` AI permissions | Member 1 supplies current active user/role and current patient scope for AI_PATIENT_SCOPE, and current AI-specific consent for AI_SOURCE, with independent denied/audit recording. |
| `AiSourceHandoff` | AI/backend team provides an authenticated, scoped and expiring source-transfer adapter. |
| `AiReadIntegration` | AI member provides read-only artifact/message queries, complete historical source dependencies, current approved knowledge source checks and validated public artifact/message fields. AI-owned tables stay with that member. |

Missing shared adapters and credentials fail closed. Foundation security continues to deny every live route.

## Provisional migrations

The scripts are in `src/main/resources/db/member3-pending/`.

* `V1001__create_medical_records.sql`: patient/uploader FKs, status check, patient/date and uploader indexes, composite uniqueness for Member 1's patient-record consent FK.
* `V1002__create_record_versions.sql`: record/creator FKs, unique storage key and record/version pair, positive size/number and SHA-256/status checks, immutable-version update trigger and creator index.
* `V1003__create_medical_timeline.sql`: exact nine specified columns, patient FK, optional record link with a composite record/patient FK, and patient/date and record indexes.
* `V1004__create_emergency_profiles.sql`: unique patient FK, optional emergency information and nonnegative optimistic version.
* `V1005__create_emergency_qr_tokens.sql`: profile FK, unique token hash, expiry and revocation checks, status check, profile index and partial unique index allowing one `ACTIVE` token per profile.
* `V1006__create_emergency_access_requests.sql`: QR and user FKs, request status/decision consistency and independent decision-maker constraints, plus FK indexes.
* `V1007__create_emergency_access_grants.sql`: unique request FK, reviewer FK, expiry/revocation/review consistency checks and reviewer index.
* `V1008__create_verifications.sql`: doctor, laboratory and reviewer FKs, exactly-one-target check, status and review checks, indexes and one-pending-application uniqueness per target.
* `V1009__create_complaints.sql`: reporter and resolver FKs, status/resolution consistency checks and reporter/date, resolver and status/date indexes.

* `V1010__create_ai_jobs.sql`: version/requester foreign keys, allowed task and status values, terminal timestamps and unique active version/requester/task tuple.
* `V1011__create_ai_conversations.sql`: patient/creator foreign keys, language and status checks and owner/patient indexes.
* `V1012__strengthen_member3_integrity.sql`: forward file-size/MIME checks and AI job status/date index; no new columns.

Member 1's identity/patient tables precede these migrations. Member 2's `doctorProfiles` and `laboratories` must exist before `verifications`. Agree on version numbers before moving the scripts to `db/migration`. No scripts have been applied to `aarovya_db`.

## Build and tests

From this directory, use the installed Maven executable.

```powershell
mvn clean compile
mvn test
mvn clean verify
```

The default test suite runs storage, isolated controller contract, dependency and foundation-security tests. The controller contract tests instantiate the controller with a mocked service in a standalone MVC test; the actual Spring Boot security tests keep the application security chain enabled and deny requests.

PostgreSQL persistence tests are opt-in. They require a disposable PostgreSQL database named `aarovya_record_test` on loopback. These tests clear their respective administration, emergency, timeline and record tables, apply the test-only fixtures and provisional migrations, and use mocked authorization, verification, account status, MFA, consent, audit and scanner dependencies. The record regression tests mock the timeline service, and the timeline persistence tests use the actual record/timeline services together. The Phase 4 QR regression tests mock the grant hook, while the Phase 5 access tests exercise real QR, request and grant services together. The administration persistence tests use actual verification/complaint tables and shared-service mock answers that lock and update synthetic professional, account and session reference rows within the same transaction. Keep this database separate from the project database. Set the following test-specific environment variables and run `mvn clean verify`.

| Variable | Value |
| --- | --- |
| `AAROVYA_RECORD_TEST_DB_URL` | `jdbc:postgresql://127.0.0.1:<test-port>/aarovya_record_test` |
| `AAROVYA_RECORD_TEST_DB_USERNAME` | Test database username |
| `AAROVYA_RECORD_TEST_DB_PASSWORD` | Test database password |

Without the test URL, the database suite is skipped. The test-only fixture SQL is under `src/test/resources` and is available only to the test context. Administration tests cover pending professional ownership and eligibility, evidence validation and cleanup, concurrent verification decisions, rollback across professional/application status, complaint ownership and resolution, scope/MFA, account suspension and simulated session enforcement, audit redaction and scoped dashboard counts. Actual shared-scanner, JWT and Member 1/2 service integration remains pending. Phase 7 persistence tests use mocked FastAPI, authorization, secure handoff and AI read services against real isolated PostgreSQL. RestClient tests use a loopback HTTP mock only. The Postman AI examples require persisted synthetic record/version and conversation IDs and shared authorization.

QR regression tests decode the actual generated, axis-aligned PNG with ZXing pure-barcode mode. A Phase 6 diagnostic found intermittent location-detection failures with the ordinary reader even though the pure image decoded correctly. Production QR generation is unchanged, and live camera scanning remains part of end-to-end integration testing.

### Postman

Import `postman/AAROVYA_Member3.postman_collection.json`. It includes all 36 implemented API contracts through the Java AI Gateway, with synthetic examples and HTTP assertions. Set persisted IDs, future consent/QR expiry, timeline dates and appropriate test access tokens. For emergency access, use separate verified doctor, scoped admin, independent reviewer and patient/guardian tokens. Scan only a synthetic QR locally and supply its opaque value as `emergencyToken`. For administration, use an eligible professional token for verification and choose one target ID with a synthetic PDF, PNG or JPEG evidence file. Use a different scoped admin token with MFA for decisions and administrative queries. Use a normal authenticated account for complaint submission and own listing. The collection captures request, grant, verification and complaint IDs. Use only synthetic information. All application routes still deny access until shared security is integrated. Positive end-to-end Postman requests are pending shared integration.

## Integration

Member 1 will supply the shared authentication, authorization, consent, audit and exception handling. Replace the temporary `FoundationSecurityConfig` and Member 3 error handler when integrating the shared services. All routes are currently denied, and Spring Boot's default generated user is disabled.

| Integration contract | Required implementation |
| --- | --- |
| `RecordIntegration` | Member 1 adapter for current actor, role/ownership/patient scope, per-record consent including expiry/revocation, explicit download scope, qualified review, consent creation and auditing. `TIMELINE_READ` checks patient, guardian or verified doctor scope (including an applicable record grant for scoped professionals). `mayAccessClinicalTimelineEvent` requires the agreed clinical source scope. `EMERGENCY_PROFILE_READ/WRITE` require the patient owner or verified guardian with appropriate scope. `EMERGENCY_QR_CREATE/REVOKE` require the patient account that owns the profile. `EMERGENCY_ACCESS_AUTHORIZE/REVIEW` require active scoped administrators, `EMERGENCY_ACCESS_HISTORY` requires patient owner or authorized guardian. `isActiveVerifiedDoctor` combines Member 1 active account/role and Member 2 active verification; `hasCurrentMfa` refers to the current authenticated session. `findEmergencyAccessHistory` supplies patient-scoped, paginated, redacted audit results. Denied audit events must persist independently of business rollback. |
| `RecordTimeline` | Implemented by `MedicalTimelineService` in Phase 3; both upload operations participate in the same record transaction. |
| `RecordMalwareScanner` | Actual team-approved scanner. Return clean only after a successful scan. Missing or failed scanner blocks upload. |
| `EmergencyGrantRevocation` | Implemented by `EmergencyAccessService` in Phase 5. Revoke all unrevoked grants derived from a QR within the same transaction. |
| `RecordIntegration` administration methods | `maySubmitVerification` authorizes active professional accounts under the agreed onboarding policy, including eligible pending professionals. `mayAdminister` verifies active admin scope per operation and resource. Current-session MFA is separately required for all admin operations. |
| `ProfessionalVerificationIntegration` | Member 2 adapter for a professional profile row lock, owning user ID, onboarding eligibility and status update in the same transaction as the verification. |
| `AdminIntegration` | Member 1 adapter for scoped/paged account and audit queries, actual account row lock, target-status authorization, status update, session revocation and scoped account aggregate counts. Member 1 must reject suspended/inactive accounts with current JWTs during protected requests. |

Missing integration beans fail closed. `RecordShareRequest` and `RecordConsentResponse` are temporary contract DTOs for Member 1's shared consent request/response, which are not yet available. Consent storage remains Member 1's responsibility. Member 2's lab staging, validated report publication, clinical event source scope and event types are pending agreement.

Coordinate Flyway migration numbering and referenced tables with Members 1, 2 and the AI member before applying production migrations.

## Final corrections and verification

All 36 public API contracts remain unchanged. The common temporary error handler handles oversized multipart requests globally (413 FILE_TOO_LARGE with JSON error envelope), unsupported request media (415), and invalid multipart data (400). AI path IDs must be positive; both zero and negative IDs return 400. Numeric enums and fractional integer inputs are rejected. Free text accepted by the record, clinical timeline, emergency and administration services is bounded at a provisional 10,000 characters and rejects NUL; existing shorter field-specific limits still apply. Final limits require team approval.

The job dispatch logic makes explicit 4xx rejection terminal and returns a safe error without leaving a QUEUED active tuple. Retry after a known refusal may create a new identity. Uncertain dispatch retains the original identity; durable recovery still needs the AI member's agreed claim/lookup protocol. Source authorization is rechecked immediately before releasing history, and unavailable authorization/knowledge dependencies propagate 503 instead of appearing as an ordinary empty history. True atomic revocation and proof of citation provenance require shared contract support.

Private storage checks the configured root/ancestors and verifies size and SHA-256 before publication after the scan, download and private AI handoff. Keep filesystem ACLs and a trusted nonpublic root; concurrent external file changes, crash recovery, retention and reconciliation need deployment policy. The record sharing service validates returned consent identity, recipient, grantor, active status, nonempty permissions and expiry. Member 1 is still responsible for semantic permissions, scope and atomic audit recording. Clinical event creation requires an existing transaction. Record, timeline, verification and complaint lists and local dashboard scans use bounded database batches while checking each row before counting; shared query predicates and full bounded AI-owned history/artifact reads remain pending for larger workloads.

Single-instance, per-actor/per-route rate limiting is enabled for QR/emergency access and AI endpoints. Defaults are provisional: 20 QR/emergency requests/minute, 60 AI writes/minute and 120 AI reads/minute. Configure AAROVYA_RATE_LIMIT_QR_PER_MINUTE, AAROVYA_RATE_LIMIT_AI_WRITE_PER_MINUTE and AAROVYA_RATE_LIMIT_AI_READ_PER_MINUTE. The local limiter is bounded and returns 429; the team must agree shared distributed/edge rate limits. Member 3 HTTP responses include no-store; infrastructure and shared audit redaction must still be verified.

The full HTTP audit is opt-in using AAROVYA_HTTP_AUDIT=true with the exact isolated test database URL pattern. Run mvn -o clean verify using the test database credentials described above. The actual production entry point is tested with deny-all unchanged; a separate test-only Spring application authenticates synthetic fixture actors and exercises all positive/negative requests with real B3 services and database and a loopback FastAPI stub. Test fixtures and harness are excluded from the production JAR. HTTP observation failures are recorded in target/http-api-audit-observations.md; the diagnostic JUnit test asserts execution completeness, and the separate matrix records individual PASS/FAIL/BLOCKED statuses. No positive production claim is made while shared authentication, scanner, clinical publication, evidence delivery and actual AI integration are incomplete.

See [technical audit](../docs/Member3_Technical_Audit.md) and [HTTP testing report](../docs/Member3_HTTP_API_Test_Report.md) for baseline and correction status. The provisional migration numbering must be coordinated before deployment. No production database was modified.

### Final correction test result

The final clean Maven verify passed 188 tests with zero failures, errors or skipped. The actual HTTP diagnostic exercised 404 requests and 21 persistence/binary checks: 425 PASS, 0 FAIL and 36 separately recorded BLOCKED real-positive acceptance cases. All 36 authorized fixture success contracts passed. The isolated database was removed; production remains fail-closed. The full before/after matrix and 26 finding dispositions are in the linked audit reports.
