
# AAROVYA — Member 2 Backend

## 1. Project Overview

AAROVYA is an integrated digital healthcare platform designed
to connect patients, doctors, laboratories, guardians and
administrators through a secure healthcare system.

Member 2 is responsible for implementing clinical operations,
appointment management, consultations, laboratory services,
medication management, notifications and simulated payments.

This backend is developed independently and prepared for
integration with the remaining AAROVYA backend modules.

## 2. Project Information

| Parameter | Value |
|---|---|
| Project Name | aarovya-member2 |
| Base Package | com.aarovya |
| Language | Java 21 |
| Framework | Spring Boot 3.5.5 |
| Build Tool | Maven |
| Database | PostgreSQL |
| Database Version | PostgreSQL 17 |
| Database Name | aarovya_member2_dev |
| Server Port | 8083 |
| API Base Path | /api/v1 |
| Packaging | JAR |
| IDE | Eclipse |
| API Testing | Postman |
| Database Management | pgAdmin |
| Database Migration | Flyway |

The application defaults to port 8083. Set SERVER_PORT to another
unused port when needed, and SERVER_ADDRESS to 127.0.0.1 for an
isolated local launch. The complete stabilization HTTP regression
was executed on 8083.

## 3. Implemented Modules

- Doctor profile management
- Doctor availability management
- Appointment management
- Consultation management
- Clinical notes
- Prescription management
- Laboratory management
- Laboratory test management
- Laboratory booking
- Specimen management
- Laboratory results
- Medication management
- Medication schedules
- Medication reminders
- Dose reporting
- Notifications
- Mock payment management
- Development JWT authentication
- Role-based authorization
- Global exception handling
- Request validation

## 4. Technology Stack

### Backend

- Java 21
- Spring Boot 3.5.5
- Spring Web
- Spring Data JPA
- Hibernate
- Spring Security
- OAuth2 Resource Server
- Jakarta Bean Validation
- Maven

### Database

- PostgreSQL
- PostgreSQL JDBC Driver
- Flyway
- HikariCP

### Development Tools

- Eclipse IDE
- Postman
- pgAdmin
- Git
- GitHub

PostgreSQL is the only supported database.

## 5. Project Structure

    aarovya-member2/
    |
    |-- src/main/java/com/aarovya/
    |   |-- doctor/
    |   |-- appointment/
    |   |-- consultation/
    |   |-- lab/
    |   |-- medication/
    |   |-- notification/
    |   |-- payment/
    |   |-- security/
    |   |-- integration/
    |   |-- exception/
    |   |-- config/
    |   |-- AarovyaMember2Application.java
    |
    |-- src/main/resources/
    |   |-- db/migration/
    |   |-- application.properties
    |   |-- application-dev.properties
    |
    |-- src/test/java/
    |-- scripts/
    |-- .mvn/
    |-- .gitignore
    |-- pom.xml
    |-- mvnw
    |-- mvnw.cmd
    |-- README.md

Business modules contain their respective entities,
repositories, DTOs, services and controllers.

## 6. Database Configuration

Create a PostgreSQL database using pgAdmin.

    CREATE DATABASE aarovya_member2_dev;

Default connection details:

| Parameter | Value |
|---|---|
| Host | localhost |
| Port | 5432 |
| Database | aarovya_member2_dev |
| Username | postgres or configured database user |
| Password | Environment variable |

Do not manually create the application tables.

Flyway automatically executes the database migrations
when the application starts.

Hibernate validates the database schema instead of
automatically modifying it.

## 7. Flyway Database Migrations

| Version | Purpose |
|---|---|
| V1 | Doctor tables |
| V2 | Appointment tables |
| V3 | Consultation tables |
| V4 | Prescription tables |
| V5 | Laboratory tables |
| V6 | Medication tables |
| V7 | Notification tables |
| V8 | Payment tables |
| V9 | Appointment price snapshot |
| V10 | Enhanced payment gateway support |
| V11 | Durable notification outbox |

The independent Member 2 database contains 21 application
entities and corresponding JPA repositories, plus the JDBC-backed
notification outbox table.

Flyway also maintains its schema history table.

During shared database integration, migration versions,
foreign keys and table ownership must be coordinated
with the remaining backend members.

Do not directly execute conflicting migration versions
against the combined database.

## 8. Environment Variables

Configure environment variables through Eclipse:

Run > Run Configurations > Java Application >
AarovyaMember2Application > Environment

| Variable | Value or Purpose |
|---|---|
| DB_URL | PostgreSQL JDBC connection URL |
| DB_USERNAME | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| SERVER_PORT | 8083 by default |
| SPRING_PROFILES_ACTIVE | dev for independent testing |
| MEMBER2_JWT_SECRET | Base64-encoded development secret |
| MEMBER2_JWT_ISSUER | aarovya-member2-dev |
| MEMBER2_JWT_AUDIENCE | aarovya-member2 |
| PAYMENT_PROVIDER | mock or disabled |
| MOCK_PAYMENT_WEBHOOK_SECRET | Local mock signing secret |
| MEDICATION_SCHEDULER_ENABLED | false until required |
| SHOW_SQL | true or false |
| AAROVYA_LOG_LEVEL | INFO or DEBUG |
| MEMBER2_CORS_ALLOWED_ORIGINS | Allowed frontend origins |

The development JWT secret must decode to at least
32 bytes and must match the development token generator.

Actual passwords, JWT secrets and webhook secrets
must never be committed to GitHub.

See [.env.example](.env.example) for the blank local environment
template. Load those variables in the Eclipse launch configuration
or process environment. The application does not automatically
read a .env file.

## 9. Running the Project Using Eclipse

1. Clone the GitHub repository.
2. Open Eclipse.
3. Select File > Import.
4. Select Maven > Existing Maven Projects.
5. Select the cloned project directory.
6. Import the project.
7. Configure Java 21.
8. Right-click the project.
9. Select Maven > Update Project.
10. Create the PostgreSQL development database.
11. Configure the environment variables.
12. Open AarovyaMember2Application.java.
13. Select Run As > Java Application.

Expected startup messages:

    The following 1 profile is active: "dev"
    Found 21 JPA repository interfaces.
    Successfully validated 11 migrations.
    Tomcat started on port 8083 (http)
    Started AarovyaMember2Application

Default backend URL:

    http://localhost:8083

## 10. REST API Endpoints

Base URL:

    http://localhost:8083/api/v1

### 10.1 Doctor Profile APIs

| Method | Endpoint |
|---|---|
| GET | /doctors |
| GET | /doctors/{doctorId} |
| POST | /doctors/me |
| PATCH | /doctors/me |

### 10.2 Doctor Availability APIs

| Method | Endpoint |
|---|---|
| POST | /doctors/me/availability |
| GET | /doctors/{doctorId}/availability |
| DELETE | /availability/{availabilityId} |

### 10.3 Appointment APIs

| Method | Endpoint |
|---|---|
| POST | /appointments |
| GET | /appointments |
| GET | /appointments/{appointmentId} |
| POST | /appointments/{appointmentId}/confirm |
| POST | /appointments/{appointmentId}/cancel |
| POST | /appointments/{appointmentId}/reschedule |

### 10.4 Consultation APIs

| Method | Endpoint |
|---|---|
| POST | /appointments/{appointmentId}/consultations |
| GET | /consultations/{consultationId} |
| POST | /consultations/{consultationId}/messages |
| GET | /consultations/{consultationId}/messages |
| POST | /consultations/{consultationId}/close |

### 10.5 Clinical Note APIs

| Method | Endpoint |
|---|---|
| POST | /consultations/{consultationId}/notes |
| POST | /consultation-notes/{noteId}/finalize |

### 10.6 Prescription APIs

| Method | Endpoint |
|---|---|
| POST | /consultations/{consultationId}/prescriptions |
| GET | /consultations/{consultationId}/prescriptions |

### 10.7 Laboratory APIs

| Method | Endpoint |
|---|---|
| POST | /laboratories |
| GET | /laboratories |
| GET | /laboratories/{labId}/tests |
| POST | /laboratories/me/tests |
| PATCH | /lab-tests/{testId} |

### 10.8 Laboratory Booking APIs

| Method | Endpoint |
|---|---|
| POST | /lab-bookings |
| GET | /lab-bookings |
| GET | /lab-bookings/{bookingId} |
| POST | /lab-bookings/{bookingId}/cancel |
| POST | /lab-bookings/{bookingId}/specimens |

### 10.9 Laboratory Result APIs

| Method | Endpoint |
|---|---|
| POST | /lab-bookings/{bookingId}/results |
| POST | /lab-results/{resultId}/validate |
| POST | /lab-results/{resultId}/publish |
| GET | /lab-results/{resultId} |

### 10.10 Medication APIs

| Method | Endpoint |
|---|---|
| POST | /patients/{patientId}/medications |
| GET | /patients/{patientId}/medications |
| PATCH | /medications/{medicationId} |
| POST | /medications/{medicationId}/schedules |
| PATCH | /medication-schedules/{scheduleId} |
| GET | /patients/{patientId}/dose-events |
| POST | /medication-schedules/{scheduleId}/dose-reports |

### 10.11 Notification APIs

| Method | Endpoint |
|---|---|
| GET | /notifications |
| PATCH | /notifications/{notificationId} |

### 10.12 Payment APIs

| Method | Endpoint |
|---|---|
| POST | /payments/intents |
| GET | /payments/{paymentId} |
| POST | /payments/webhooks/{provider} |
| POST | /payments/{paymentId}/mock-checkout |

Total implemented API endpoints: 49.

The endpoint list represents the current implementation.
Request DTOs, response DTOs, authorization requirements,
query parameters and final shared API contracts must
be reviewed during integration.

## 11. Authentication and Authorization

Protected APIs require a valid JWT access token.

Authorization header:

    Authorization: Bearer <access_token>

Supported roles:

- PATIENT
- DOCTOR
- LABORATORY
- GUARDIAN
- ADMIN

Security features include:

- JWT signature validation
- Token expiration validation
- Issuer and audience validation
- Role-based authorization
- User identity validation
- Resource ownership validation
- Patient access authorization
- Stateless authentication
- Restricted CORS configuration
- Safe error responses

Development JWT generation is provided under
src/test/java/com/aarovya/testing.

Development tokens and synthetic users are intended
only for independent local testing.

The final integrated application must use Member 1
authentication and trusted user identity.

## 12. Cross-Member Integration

### Member 1

Required integrations:

- Authentication
- User identity
- Patient identity
- Guardian authorization
- Consent enforcement
- Persistent audit logging

### Member 2

Responsible for:

- Doctor and clinical operations
- Appointments
- Consultations
- Prescriptions
- Laboratory operations
- Medication management
- Notifications
- Mock payments

### Member 3

Required integrations:

- Doctor verification
- Laboratory verification
- Medical record publication
- Relevant administrative workflows

### Member 4

Required coordination:

- Medical timeline
- Medical record sharing
- Record access workflows

### AI Module

Relevant clinical data may be consumed by the AI module
through approved, authorized integration contracts.

AI-generated outputs must not replace clinical
authorization or professional medical decisions.

## 13. Integration Gateway Interfaces

The integration package provides the following contracts:

| Gateway | Responsibility |
|---|---|
| IdentityGateway | User and patient identity |
| PatientAccessGateway | Patient and guardian access |
| VerificationGateway | Doctor and laboratory approval |
| AuditGateway | Audit event recording |
| MedicalRecordGateway | Medical record publication |

Unavailable default gateways fail safely when their
required integrations are missing.

Development implementations must not be activated
in production.

The development audit gateway writes diagnostic logs
and does not replace persistent audit storage.

For independent API workflow tests, the optional `api-test`
profile can be combined with `dev` or `test` on a disposable
PostgreSQL database. It grants explicit permissions only to the
named synthetic doctor and guardian for patient 1001, verifies
specific synthetic professional registrations, and supplies an
in-process medical record publication fixture. Production profiles
exclude this configuration. Doctor and laboratory approval and
role-separated laboratory staff must be explicitly provisioned
for those synthetic records.

## 14. Payment Module

The payment module currently supports simulated payments.

Development payment provider:

    mock

Default payment provider:

    disabled

Implemented payment functionality includes:

- Payment intent creation
- Booking amount validation
- Idempotency handling
- Mock checkout
- Webhook signature validation
- Payment status management
- Payment event recording

No real money is collected.

Live payment gateway integration is outside the
current implementation.

## 15. Medication Reminder Scheduler

Medication functionality includes:

- Medication management
- Medication schedules
- Reminder generation
- Reminder delivery
- Dose reporting

The scheduler is disabled by default.

Enable it only when the required identity and
notification integrations are available.

Environment variable:

    MEDICATION_SCHEDULER_ENABLED=true

Reminder functionality requires dedicated functional
and concurrency testing before production use.

## 16. Notification Module

The notification module supports in-application
notification storage and retrieval.

Appointment, payment, consultation, prescription and laboratory
transitions publish in-application notifications. Business events
also persist a pending notification outbox row in their transaction.
Delivery creates the notification and removes the pending row in a
separate transaction. Failed deliveries are retried by the scheduler.
Shared identity and production audit integration remain necessary.

Email and SMS delivery are not part of the current
Member 2 notification implementation.

## 17. Error Handling

| HTTP Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful request without response body |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Access denied |
| 404 | Resource not found |
| 405 | Unsupported HTTP method |
| 409 | Business or database conflict |
| 415 | Unsupported content type |
| 500 | Internal server error |
| 503 | Required service unavailable |

A 503 response can occur when a required cross-member
integration has not yet been connected.

Do not bypass authorization or manually approve
clinical resources to avoid integration errors.

## 18. Building the Project

Using Eclipse:

1. Right-click aarovya-member2.
2. Select Run As > Maven build.
3. Enter the goals:

       clean install -DskipTests

4. Click Run.

Expected result:

    BUILD SUCCESS

Generated artifact:

    target/aarovya-member2-0.0.1-SNAPSHOT.jar

This build verifies compilation and packaging.
It does not verify functional correctness because
automated test execution is skipped.

## 19. Integration Checklist

- [ ] Align shared Java and Spring Boot versions.
- [ ] Confirm the final shared PostgreSQL schema.
- [ ] Reconcile Flyway migration versions.
- [ ] Reconcile shared foreign keys.
- [ ] Connect Member 1 authentication.
- [ ] Connect trusted user and patient identity.
- [ ] Connect guardian access and consent.
- [ ] Connect persistent audit logging.
- [ ] Connect doctor and laboratory verification.
- [ ] Connect medical record publication.
- [ ] Coordinate Member 4 timeline integration.
- [ ] Verify notification delivery and retry policy against shared integrations.
- [ ] Verify frontend API contracts.
- [ ] Review security configuration.
- [ ] Execute automated tests.
- [ ] Test all 49 APIs using Postman.
- [ ] Verify database changes using pgAdmin.
- [ ] Perform end-to-end integration testing.

## 20. Testing Status

Verified in isolated development testing:

- Spring Boot application startup
- PostgreSQL database connectivity
- Flyway migration validation
- JPA repository initialization
- JAR artifact generation
- Signed JWT authentication and authorization checks
- Positive HTTP requests for all 49 API mappings and database verification
- Simulated payment intent, webhook verification, idempotency and checkout
- Medication reminder generation and delivery
- Notification outbox rollback and failed-delivery retry
- Competing profile, availability and appointment requests

Pending integrated verification:

- Cross-member authorization tests
- Real professional approval, persistent audit and medical record publication
- Approved sandbox payment provider and reconciliation tests
- Distributed scheduler, notification, concurrency and performance tests
- Populated historical-price upgrade and shared Flyway history
- Frontend integration tests

## 21. GitHub and Security Guidelines

Do not commit:

- Database passwords
- JWT secrets
- Webhook secrets
- Generated access tokens
- Private keys
- Database backups
- Real patient information
- Maven target directory
- Eclipse local launch configurations

Use synthetic data during development and testing.

Coordinate shared schema and API changes with
all backend team members.

## 22. Current Project Status

Status: Integration Candidate

The core Member 2 backend implementation is available
for team integration.

Real cross-member integrations and integrated acceptance
testing are pending.

The project is not yet production-ready.

## Integration handover

- [Final readiness report](docs/AAROVYA-Member-2-Final-Readiness-Report.md)
- [Frontend integration guide](docs/AAROVYA-Member-2-Frontend-Integration-Guide.md)
- [OpenAPI specification](docs/AAROVYA-Member-2-OpenAPI.yaml)
- [Backend integration guide](docs/AAROVYA-Member-2-Backend-Integration-Guide.md)
- [Database documentation and ER diagram](docs/AAROVYA-Member-2-Database-Documentation.md)
- [GitHub handover](docs/AAROVYA-Member-2-GitHub-Handover.md)
- [API testing tracker](docs/AAROVYA-API-Test-Tracker.csv)
- [Postman collection](docs/AAROVYA-Member-2.postman_collection.json)
- [Local Postman environment template](docs/AAROVYA-Local-Dev.postman_environment.json)

## 23. Project Ownership

Project: AAROVYA

Module: Backend Member 2

Responsibility: Clinical Operations, Laboratory Services,
Medication Management, Notifications and Mock Payments.

Developed as part of the AAROVYA healthcare platform.
