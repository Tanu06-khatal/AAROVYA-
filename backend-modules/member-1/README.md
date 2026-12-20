# AAROVYA — Backend Member 1

Independent Spring Boot backend for authentication, user and patient identity, delegated access, consent and audit. Submitted for integration review, not as a complete stand-alone production deployment.

**Repository:** `Tanu06-khatal/AAROVYA-`  
**Module:** `backend-modules/member-1/`  
**Pull request:** `backend-member-1` → `integration`

## Technology

- Java 17, Spring Boot 3.5.5, Spring Security, Spring Data JPA and Hibernate
- PostgreSQL, Flyway, Maven Wrapper, JJWT 0.12.6, Jakarta Validation
- BCrypt password hashing, SMTP email delivery, JUnit 5, Mockito and MockMvc

## Implemented scope

- Patient-only public registration; user/role initialization; email verification; login, JWT access tokens, rotating refresh tokens and logout.
- Password reset and change, email OTP-based MFA (required for admin, doctor and laboratory roles; optional for patients).
- Patient profiles with optimistic version checking, append-only health history corrections, guardian/dependent relationships, emergency contacts.
- Delegation and record-level consent with expiry, revocation and consent events; patient access history/auditing.
- Existing doctor and laboratory profile adapters aligned with Member 2's schema; administrator approval endpoints retained.
- User deactivation, session revocation and pending authentication-factor invalidation. Role assignment/removal endpoints are intentionally disabled.

Package layout: `controller`, `dto`, `entities`, `dao`, `services`, `services/implementation`, `security`, `config`, `exception` and `util` under `src/main/java/com/aarovya`.

## Build and test

From this module's directory:

```powershell
.\mvnw.cmd clean test
```

On Linux/macOS use `./mvnw clean test` (ensure the wrapper is executable). Java 17 must be installed and Maven must be able to resolve dependencies. The supplied five unit/MVC test classes use mocks and do not require a live PostgreSQL or SMTP service.

Latest supplied Windows build log (20 December 2026):

| Test class | Passed |
| --- | ---: |
| AdminControllerTest | 10 |
| JwtAuthenticationFilterTest | 6 |
| JwtServiceTest | 16 |
| AuthServiceImplTest | 18 |
| UserServiceImplTest | 13 |
| **Total** | **63** |

142 main Java sources compiled; 0 failures, 0 errors, 0 skipped; **BUILD SUCCESS**. These are the developer's reported results, not an independent rerun of the complete system.

## Database ownership and migration order

Member 1 owns the following five Flyway scripts under `src/main/resources/db/migration/`:

| Version | Tables created |
| --- | --- |
| V1 | users, roles, "userRoles" |
| V2 | "authSessions", "authFactors" |
| V3 | "patientProfiles", "patientHistory", "patientRelationships", "emergencyContacts" |
| V4 | "delegations", "consents", "consentEvents" |
| V5 | "auditLogs" |

Keep quoted mixed-case identifiers exactly as declared in the SQL. Member 2 owns doctor and laboratory tables. Member 3 owns medical records. Member 1 defers its cross-module consent foreign key to `db/member1-pending/V2001__add_consent_medical_record_fk.sql`, which references `"medicalRecords"(record_id, patient_id)` and must run only after that composite unique key exists.

Member 2's original V1–V10 versions collide with Member 1's V1–V5. For local integration only, copies of Member 2 V1 and V5 were assigned V101 and V105, and Member 3 V1001 was copied unchanged. The team's final migration numbering and ordering must be agreed before integration. Never rename or modify a migration already applied to a shared database.

## Local runtime setup

The base and production configurations use `spring.jpa.hibernate.ddl-auto=validate`. Base configuration disables Flyway; production inherits that setting. Consequently, the five Member 1 migrations alone are **not** enough to start all mapped entities. Use a separately prepared schema, or reproduce the isolated integration test below; never use a live patient database for these tests.

### Recreate the isolated integration test (Windows PowerShell)

1. From the module root, ensure the repository has the Member 2/3 remote refs, and PostgreSQL is running. Create a fresh empty database named `aarovya_integration_test` using pgAdmin. Do not drop or reset an existing database.
2. Obtain these three SQL files from the corresponding reviewed teammate branches (or the equivalent approved snapshots). Place **local testing copies only** under `src/main/resources/db/integration-test/`:

| Source | Local test filename |
| --- | --- |
| `origin/backend-member-2:backend-modules/member-2/src/main/resources/db/migration/V1__create_doctor_tables.sql` | V101__create_doctor_tables.sql |
| `origin/backend-member-2:backend-modules/member-2/src/main/resources/db/migration/V5__create_laboratory_tables.sql` | V105__create_laboratory_tables.sql |
| `origin/backend-member-3:backend-modules/member-3/src/main/resources/db/member3-pending/V1001__create_medical_records.sql` | V1001__create_medical_records.sql |

Review the teammate scripts for dependencies and compatibility before running; later branches may differ from the tested copies. The test profile and these copies are not part of the Member 1 submission.

3. Create a local-only `src/main/resources/application-integration-test.properties`:

```properties
server.port=8081
spring.datasource.url=jdbc:postgresql://localhost:5432/aarovya_integration_test
spring.datasource.username=${DB_USERNAME:postgres}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=org.postgresql.Driver
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
spring.flyway.enabled=true
spring.flyway.locations=classpath:db/migration,classpath:db/integration-test,classpath:db/member1-pending
spring.flyway.baseline-on-migrate=false
spring.flyway.clean-disabled=true
spring.flyway.validate-on-migrate=true
jwt.secret=${JWT_SECRET}
jwt.expiration=900000
jwt.refresh-expiration-days=7
spring.mail.host=${MAIL_HOST:smtp.gmail.com}
spring.mail.port=${MAIL_PORT:587}
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
spring.mail.properties.mail.smtp.connectiontimeout=5000
spring.mail.properties.mail.smtp.timeout=5000
spring.mail.properties.mail.smtp.writetimeout=5000
spring.mail.test-connection=true
app.mail.from=${MAIL_USERNAME}
app.frontend.url=${FRONTEND_URL:http://localhost:5173}
```

4. Set these environment variables privately in Eclipse Run Configurations → Environment (or the shell launching Maven). Never enter real values into committed configuration or share them in screenshots.

| Variable | Purpose |
| --- | --- |
| DB_USERNAME, DB_PASSWORD | Local database connection |
| JWT_SECRET | Base64-encoded, cryptographically random signing key (use at least 32 random bytes; 64 bytes is a suitable choice) |
| MAIL_USERNAME, MAIL_PASSWORD | Authorized SMTP account and its app-specific credential |
| MAIL_HOST, MAIL_PORT | Optional SMTP host and port |
| FRONTEND_URL | Optional frontend origin used in email links |
| SPRING_PROFILES_ACTIVE | `integration-test` for the isolated setup |
| AAROVYA_ADMIN_FULL_NAME, AAROVYA_ADMIN_EMAIL, AAROVYA_ADMIN_MOBILE, AAROVYA_ADMIN_PASSWORD | Optional bootstrap admin; supply all four or none. Use a test mailbox and a unique password of at least 12 characters and at most 72 UTF-8 bytes. |

An existing admin is looked up by email; altering environment variables does not automatically rewrite an existing database account. Mail setup is necessary for the tested email flow. Use only synthetic users and authorized mailboxes.

5. Run `.\mvnw.cmd spring-boot:run` with the profile active, or launch `AarovyaApplication` in Eclipse using that profile. The expected local API base URL is `http://localhost:8081/api`. On a fresh database with the same SQL copies, nine migrations should apply, followed by Hibernate validation. Local integration startup was reported successful. If a migration fails, inspect it rather than disabling constraints or modifying the Flyway history arbitrarily.

## API reference (selected endpoints)

Use JSON request bodies and `Authorization: Bearer <access-token>` on protected requests. IDs below are resource IDs, not interchangeable with user IDs. Request/response DTOs are in the source tree. Private token values must stay in local Postman variables.

| Method | Path (relative to /api) | Purpose |
| --- | --- | --- |
| POST | /auth/register | Register a patient |
| POST | /auth/verify-email | Verify email token |
| POST | /auth/login | Login; may return MFA challenge |
| POST | /auth/mfa/verify | Verify login challenge |
| POST | /auth/mfa/setup, /auth/mfa/setup/verify | Enable MFA |
| POST | /auth/refresh, /auth/logout | Rotate or revoke refresh session |
| POST | /auth/forgot-password, /auth/reset-password, /auth/change-password | Password lifecycle |
| GET, PUT | /patient-profiles/me | Read/update own profile |
| GET, PUT | /patient-profiles/{profileId} | Read/update authorized profile |
| GET, POST | /patient-profiles/{patientProfileId}/health-history | Read/add history |
| PATCH | /health-history/{historyId} | Append a correction |
| POST | /patient-profiles/{patientProfileId}/dependents | Create dependent |
| GET | /patient-profiles/me/dependents | List dependents |
| GET | /patient-profiles/{patientProfileId}/relationships | List relationships |
| GET, POST | /patient-profiles/{patientProfileId}/emergency-contacts | Read/add contacts |
| PATCH, DELETE | /emergency-contacts/{contactId} | Update/delete contact |
| GET, POST | /patient-profiles/{patientProfileId}/delegations | Read/grant delegations |
| GET | /delegations/me | Received delegations |
| POST | /delegations/{delegationId}/revoke | Revoke delegation |
| GET, POST | /patient-profiles/{patientProfileId}/consents | Read/grant record consent |
| GET | /consents/{consentId}, /consents/me/received | Read consent/received consents |
| POST | /consents/{consentId}/revoke | Revoke consent |
| GET | /consents/{consentId}/events | Read consent events |
| GET | /patient-profiles/{patientProfileId}/access-history | Read audit history |
| GET, POST, PUT | /doctor-profiles/me, /laboratory-profiles/me | Role-specific profile adapter |
| PATCH | /admin/doctors/{profileId}/verify, /admin/laboratories/{profileId}/verify | Admin approval |
| GET | /users, /users/{id}, /roles | Admin user/role reads |
| PUT, PATCH | /users/{id} (PUT), /users/{id}/deactivate (PATCH) | Admin update/deactivation |

Access JWT lifetime in prod/integration-test is 15 minutes (base config currently 24 hours). Refresh tokens expire after seven days by default and are rotated; keep the new refresh token returned from each successful refresh. Email verification/reset tokens expire after 30/15 minutes by default. Email OTP challenge lifetime is five minutes, with five failed attempts allowed per challenge. Align these policies before deployment.

## Test status and integration limits

Reported local checks: email delivery/verification, patient registration/login, successful refresh, authenticated patient reads/updates, history and emergency contact APIs, delegated/consent flows, access-history reporting. An incorrect patient ID returned 403; invalid authentication returned 401. Consent checks used a synthetic Member 3 medical record in the disposable database.

An admin MFA challenge was issued and an expired challenge rejected; successful live admin OTP completion was not retested. Real administrator approvals, doctor/laboratory CRUD, password-reset/change and logout end-to-end, verified guardian approval, permission enforcement across actual Member 2/3 endpoints, concurrent database races and complete integrated migrations remain to be tested. Passing mocks do not establish production readiness. Public email-verification resend and guardian verification/approval workflows are not exposed by the current controllers.

Team decisions: confirm one-vs-many laboratory ownership (Member 1 currently assumes one lab per owner); agree profile API field names and verification ownership; coordinate role provisioning; agree migration numbering; enforce consent at Member 3's actual record-access endpoints. Add appropriate security and privacy review, including rate limiting, TLS, audit coverage and safe deployment settings, before real patient data is used.

## Submission checklist

- Include `pom.xml`, `.mvn/`, `mvnw`, `mvnw.cmd`, `src/main/java/`, the five owned migrations, the pending consent FK, safe base/prod configuration, tests, `.gitignore` and this README.
- Exclude `target/`, Eclipse metadata, `logs/`, `*.log`, `*.bak`, private launch configurations, database exports, private environment files, the local integration-test profile and teammate test SQL copies.
- Inspect every staged file and diff for credentials, access/refresh/reset/verification tokens, personal data and unintended teammate changes. Configuration placeholders are not a comprehensive secret scan.
- Commit only Member 1 files on `backend-member-1`. Push without force and open a PR against `integration`. Request team review; do not self-merge.

Evidence: latest supplied Member 1 source archive, developer console test output (20 December 2026), and AAROVYA Member 1 Pull Request Guide.
