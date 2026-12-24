# AAROVYA HTTP API coverage

The API inventory contains all 141 method and path pairs from the Word checklist. The integrated project adds a dependent relationship decision route and two laboratory staff routes, for a total of 144.

The clean Maven build passed 125 tests. The main HTTP run passed 204 checks. A separate run passed 45 checks covering independent emergency review, the Java AI gateway and standalone patient-profile creation. Across both runs, all 144 routes were exercised and 139 returned a successful response in at least one check. The [HTTP evidence](validation-results.json) records expected and observed status codes.

Both runs used fresh PostgreSQL databases, 31 Flyway migrations, synthetic accounts, local SMTP, a mock payment provider and Microsoft Defender for document scans. The five routes that returned only expected rejection or unavailable responses require the chatbot service and its Java integrations for successful end-to-end testing.

| Method | API route | Verification |
|---|---|---|
| PATCH | `/api/admin/doctors/{profileId}/verify` | Success and expected rejection verified |
| PATCH | `/api/admin/laboratories/{profileId}/verify` | Success verified |
| POST | `/api/auth/change-password` | Success verified |
| POST | `/api/auth/forgot-password` | Success verified |
| POST | `/api/auth/login` | Success verified |
| POST | `/api/auth/logout` | Success verified |
| POST | `/api/auth/mfa/setup` | Success verified |
| POST | `/api/auth/mfa/setup/verify` | Success verified |
| POST | `/api/auth/mfa/verify` | Success verified |
| POST | `/api/auth/refresh` | Success verified |
| POST | `/api/auth/register` | Success verified |
| POST | `/api/auth/reset-password` | Success verified |
| POST | `/api/auth/verify-email` | Success verified |
| GET | `/api/consents/me/received` | Success verified |
| GET | `/api/consents/{consentId}` | Success verified |
| GET | `/api/consents/{consentId}/events` | Success verified |
| POST | `/api/consents/{consentId}/revoke` | Success verified |
| GET | `/api/delegations/me` | Success verified |
| POST | `/api/delegations/{delegationId}/revoke` | Success verified |
| GET | `/api/doctor-profiles/me` | Success verified |
| POST | `/api/doctor-profiles/me` | Success verified |
| PUT | `/api/doctor-profiles/me` | Success verified |
| GET | `/api/doctor-profiles/{profileId}` | Success verified |
| DELETE | `/api/emergency-contacts/{contactId}` | Success verified |
| PATCH | `/api/emergency-contacts/{contactId}` | Success verified |
| PATCH | `/api/health-history/{historyId}` | Success verified |
| GET | `/api/laboratory-profiles/me` | Success verified |
| POST | `/api/laboratory-profiles/me` | Success verified |
| PUT | `/api/laboratory-profiles/me` | Success verified |
| GET | `/api/laboratory-profiles/{profileId}` | Success verified |
| GET | `/api/patient-profiles/me` | Success and expected rejection verified |
| POST | `/api/patient-profiles/me` | Success and expected rejection verified |
| PUT | `/api/patient-profiles/me` | Success verified |
| GET | `/api/patient-profiles/me/dependents` | Success verified |
| POST | `/api/patient-profiles/relationships/{relationshipId}/decision` | Success and expected rejection verified |
| GET | `/api/patient-profiles/{patientProfileId}/access-history` | Success verified |
| GET | `/api/patient-profiles/{patientProfileId}/consents` | Success verified |
| POST | `/api/patient-profiles/{patientProfileId}/consents` | Success verified |
| GET | `/api/patient-profiles/{patientProfileId}/delegations` | Success verified |
| POST | `/api/patient-profiles/{patientProfileId}/delegations` | Success verified |
| POST | `/api/patient-profiles/{patientProfileId}/dependents` | Success verified |
| GET | `/api/patient-profiles/{patientProfileId}/emergency-contacts` | Success verified |
| POST | `/api/patient-profiles/{patientProfileId}/emergency-contacts` | Success verified |
| GET | `/api/patient-profiles/{patientProfileId}/health-history` | Success verified |
| POST | `/api/patient-profiles/{patientProfileId}/health-history` | Success verified |
| GET | `/api/patient-profiles/{patientProfileId}/relationships` | Success verified |
| GET | `/api/patient-profiles/{profileId}` | Success and expected rejection verified |
| PUT | `/api/patient-profiles/{profileId}` | Success verified |
| GET | `/api/roles` | Success verified |
| GET | `/api/test/secure` | Success verified |
| GET | `/api/users` | Success verified |
| GET | `/api/users/{id}` | Success verified |
| PUT | `/api/users/{id}` | Success verified |
| PATCH | `/api/users/{id}/deactivate` | Success verified |
| GET | `/api/users/{userId}/roles` | Success verified |
| POST | `/api/users/{userId}/roles` | Success verified |
| DELETE | `/api/users/{userId}/roles/{roleName}` | Success verified |
| GET | `/api/v1/admin/accounts` | Success verified |
| PATCH | `/api/v1/admin/accounts/{id}` | Success verified |
| GET | `/api/v1/admin/audit-events` | Success verified |
| GET | `/api/v1/admin/complaints` | Success verified |
| POST | `/api/v1/admin/complaints/{id}/decision` | Success verified |
| GET | `/api/v1/admin/dashboard` | Success verified |
| GET | `/api/v1/admin/verifications` | Success verified |
| POST | `/api/v1/admin/verifications/{id}/decision` | Success verified |
| POST | `/api/v1/ai-conversations` | Success verified |
| DELETE | `/api/v1/ai-conversations/{id}` | Success verified |
| GET | `/api/v1/ai-conversations/{id}/messages` | Authentication, ownership, archived state and missing adapter verified |
| POST | `/api/v1/ai-conversations/{id}/messages` | Missing chatbot handled with HTTP 503 |
| GET | `/api/v1/ai-jobs/{id}` | Unknown job returned HTTP 404 |
| GET | `/api/v1/appointments` | Success and expected rejection verified |
| POST | `/api/v1/appointments` | Success verified |
| GET | `/api/v1/appointments/{appointmentId}` | Success verified |
| POST | `/api/v1/appointments/{appointmentId}/cancel` | Success verified |
| POST | `/api/v1/appointments/{appointmentId}/confirm` | Success verified |
| POST | `/api/v1/appointments/{appointmentId}/consultations` | Success verified |
| POST | `/api/v1/appointments/{appointmentId}/reschedule` | Success verified |
| DELETE | `/api/v1/availability/{availabilityId}` | Success verified |
| GET | `/api/v1/complaints` | Success verified |
| POST | `/api/v1/complaints` | Success verified |
| POST | `/api/v1/consultation-notes/{noteId}/finalize` | Success verified |
| GET | `/api/v1/consultations/{consultationId}` | Success verified |
| POST | `/api/v1/consultations/{consultationId}/close` | Success verified |
| GET | `/api/v1/consultations/{consultationId}/messages` | Success verified |
| POST | `/api/v1/consultations/{consultationId}/messages` | Success verified |
| POST | `/api/v1/consultations/{consultationId}/notes` | Success verified |
| GET | `/api/v1/consultations/{consultationId}/prescriptions` | Success verified |
| POST | `/api/v1/consultations/{consultationId}/prescriptions` | Success verified |
| GET | `/api/v1/doctors` | Success verified |
| PATCH | `/api/v1/doctors/me` | Success verified |
| POST | `/api/v1/doctors/me` | Success verified |
| POST | `/api/v1/doctors/me/availability` | Success verified |
| GET | `/api/v1/doctors/{doctorId}` | Success verified |
| GET | `/api/v1/doctors/{doctorId}/availability` | Success verified |
| GET | `/api/v1/emergency-access/grants/{id}/profile` | Success and expected rejection verified |
| POST | `/api/v1/emergency-access/requests` | Success verified |
| POST | `/api/v1/emergency-access/requests/{id}/authorize` | Success verified |
| POST | `/api/v1/emergency-access/{id}/reviews` | Success and expected rejection verified |
| POST | `/api/v1/emergency-qr/{id}/revoke` | Success verified |
| GET | `/api/v1/lab-bookings` | Success verified |
| POST | `/api/v1/lab-bookings` | Success verified |
| GET | `/api/v1/lab-bookings/{bookingId}` | Success verified |
| POST | `/api/v1/lab-bookings/{bookingId}/cancel` | Success verified |
| POST | `/api/v1/lab-bookings/{bookingId}/results` | Success verified |
| POST | `/api/v1/lab-bookings/{bookingId}/specimens` | Success verified |
| GET | `/api/v1/lab-results/{resultId}` | Success verified |
| POST | `/api/v1/lab-results/{resultId}/publish` | Success verified |
| POST | `/api/v1/lab-results/{resultId}/validate` | Success verified |
| PATCH | `/api/v1/lab-tests/{testId}` | Success verified |
| GET | `/api/v1/laboratories` | Success verified |
| POST | `/api/v1/laboratories` | Success verified |
| POST | `/api/v1/laboratories/me/tests` | Success verified |
| GET | `/api/v1/laboratories/{labId}/staff` | Success verified |
| PUT | `/api/v1/laboratories/{labId}/staff/{userId}` | Success verified |
| GET | `/api/v1/laboratories/{labId}/tests` | Success verified |
| PATCH | `/api/v1/medication-schedules/{scheduleId}` | Success verified |
| POST | `/api/v1/medication-schedules/{scheduleId}/dose-reports` | Success verified |
| PATCH | `/api/v1/medications/{medicationId}` | Success verified |
| POST | `/api/v1/medications/{medicationId}/schedules` | Success verified |
| GET | `/api/v1/notifications` | Success verified |
| PATCH | `/api/v1/notifications/{notificationId}` | Success verified |
| GET | `/api/v1/patients/{id}/emergency-access-history` | Success verified |
| GET | `/api/v1/patients/{id}/emergency-profile` | Success verified |
| PUT | `/api/v1/patients/{id}/emergency-profile` | Success verified |
| POST | `/api/v1/patients/{id}/emergency-qr` | Success verified |
| GET | `/api/v1/patients/{id}/records` | Success and expected rejection verified |
| POST | `/api/v1/patients/{id}/records` | Success verified |
| GET | `/api/v1/patients/{id}/timeline` | Success verified |
| GET | `/api/v1/patients/{patientId}/dose-events` | Success verified |
| GET | `/api/v1/patients/{patientId}/medications` | Success verified |
| POST | `/api/v1/patients/{patientId}/medications` | Success verified |
| POST | `/api/v1/payments/intents` | Success verified |
| POST | `/api/v1/payments/webhooks/{provider}` | Success verified |
| GET | `/api/v1/payments/{paymentId}` | Success verified |
| POST | `/api/v1/payments/{paymentId}/mock-checkout` | Success verified |
| GET | `/api/v1/record-versions/{id}/download` | Success verified |
| GET | `/api/v1/records/{id}` | Success and expected rejection verified |
| GET | `/api/v1/records/{id}/ai-artifacts` | Access without AI consent denied |
| POST | `/api/v1/records/{id}/ai-processings` | Processing without AI consent denied |
| POST | `/api/v1/records/{id}/authenticity-reviews` | Success verified |
| POST | `/api/v1/records/{id}/share` | Success verified |
| GET | `/api/v1/records/{id}/versions` | Success verified |
| POST | `/api/v1/records/{id}/versions` | Success verified |
| POST | `/api/v1/verifications` | Success verified |
