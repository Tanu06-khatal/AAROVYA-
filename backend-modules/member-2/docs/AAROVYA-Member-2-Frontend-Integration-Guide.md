# AAROVYA Member 2 — Frontend Integration Guide

Generated from all 49 Java controller mappings, DTO constraints, actual development HTTP evidence, and the prior source audit. Roles are enforced again in services. Shared authentication and consent remain an integration dependency.

## Environment and client behavior

- Set VITE_API_BASE_URL to the actual server origin, e.g. http://localhost:8083. Append /api/v1 once. SERVER_PORT can override the default. Production routes remain fail-closed pending Member 1 integration.
- Development CORS accepts exact configured origins (default http://localhost:3000 and http://localhost:5173), GET/POST/PATCH/DELETE/OPTIONS, Authorization/Content-Type/Accept/Idempotency-Key, no credentialed cookies. Webhooks are backend-to-backend, not dashboard calls.
- Protected calls require Bearer access JWT. Never send a signing secret to a frontend or expose fixture tokens in builds. Role membership alone is insufficient for owned or delegated resources.
- PageResponse uses content, page (zero-based), size 1–100, totalElements, totalPages, first, last, hasNext and hasPrevious.
- Parse dates as ISO dates, date-times with timezone offsets, and schedule wall-clock times plus IANA timezone. Monetary values are amounts in INR, payment webhook amounts are integer minor units. IDs are Java Long and should be represented without accidental JS integer precision loss.
- 400 display validation fieldErrors (filter failures may expose validationErrors); 401 reauthenticate; 403 show access denied; 404 show unavailable record; 409 reload current state or use same idempotency key on safe intent retry; 503 show retryable service unavailable; 500 show generic error. No sensitive details in frontend logs.
- Existing local frontend API service is not aligned: appointment list expects Appointment[] instead of PageResponse, cancellation uses PUT instead of POST /appointments/{appointmentId}/cancel and needs JSON reason, doctor profile URLs /doctors/{doctorId}/profile do not match /doctors/{doctorId} and /doctors/me, and lab/profile routes need mapping to /laboratories. Replace mock fallbacks only after contract alignment.
- The observed frontend apiClient.ts normalizes only patient, doctor, laboratory and admin roles; add guardian role/session routing before guardian integration. Webhook inputs are provider-only and bounded to 16384 raw UTF-8 bytes; no gateway secret is a frontend credential. Admin/credential approval and lab staff admin are Member 1/3 integration features. Member 2 exposes no admin CRUD routes. Guardian dashboard reuses patient endpoints with granted patient scope.

## Endpoint contracts

### 01. POST /api/v1/doctors/me

- **Screen/feature:** Doctor profile setup and settings.
- **Role and authentication:** DOCTOR, active account. Bearer JWT.
- **Source:** DoctorController.java.createDoctorProfile; DoctorService.
- **Prerequisites:** Active doctor with no profile; unique synthetic registration.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`..
- **Parameters:** None..
- **Body and validation (DoctorProfileRequest):** specialization (string — Specialization is required; Specialization cannot exceed 100 characters; maxLength=100; minLength=1; pattern=\S, required); qualification (string — Qualification is required; Qualification cannot exceed 200 characters; maxLength=200; minLength=1; pattern=\S, required); registrationNumber (string — Registration number is required; Registration number cannot exceed 100 characters; maxLength=100; minLength=1; pattern=\S, required); experienceYears (integer — Experience years are required; Experience years cannot be negative; minimum=0; format=int32, required); consultationFee (number — Consultation fee is required; Consultation fee cannot be negative; Invalid consultation fee format; minimum=0.0; maximum=9999999999.99, required).

Synthetic request example:
```json
{
  "specialization": "General Medicine",
  "qualification": "Synthetic Test Qualification",
  "registrationNumber": "AAROVYA-TEST-DOC-201-001",
  "experienceYears": 5,
  "consultationFee": 500.0
}
```

- **Business validation:** Creates a unique profile owned by the caller, initially PENDING, and records an audit event.
- **Success:** HTTP 201; DoctorProfileResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "doctorId": 1,
  "specialization": "General Medicine",
  "qualification": "Synthetic Test Qualification",
  "registrationNumber": "AAROVYA-TEST-DOC-201-001",
  "experienceYears": 5,
  "consultationFee": 500.0,
  "verificationStatus": "PENDING",
  "createdAt": "2026-12-20T16:04:10.7301843+05:30"
}
```

### 02. PATCH /api/v1/doctors/me

- **Screen/feature:** Doctor profile setup and settings.
- **Role and authentication:** DOCTOR, own active account. Bearer JWT.
- **Source:** DoctorController.java.updateDoctorProfile; DoctorService.
- **Prerequisites:** Own pending profile from 01.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`..
- **Parameters:** None..
- **Body and validation (DoctorProfileUpdateRequest):** specialization (['string', 'null'] — Specialization cannot exceed 100 characters; Specialization cannot be blank; maxLength=100; pattern=[\s\S]*\S[\s\S]*, optional); qualification (['string', 'null'] — Qualification cannot exceed 200 characters; Qualification cannot be blank; maxLength=200; pattern=[\s\S]*\S[\s\S]*, optional); experienceYears (['integer', 'null'] — Experience years cannot be negative; minimum=0; format=int32, optional); consultationFee (['number', 'null'] — Consultation fee cannot be negative; Invalid consultation fee format; minimum=0.0; maximum=9999999999.99, optional).

Synthetic request example:
```json
{
  "consultationFee": 550
}
```

- **Business validation:** Updates own profile subject to credential and experience restrictions for approved profiles.
- **Success:** HTTP 200; DoctorProfileResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "doctorId": 1,
  "specialization": "General Medicine",
  "qualification": "Synthetic Test Qualification",
  "registrationNumber": "AAROVYA-TEST-DOC-201-001",
  "experienceYears": 5,
  "consultationFee": 550,
  "verificationStatus": "PENDING",
  "createdAt": "2026-12-20T10:34:10.730184Z"
}
```

### 03. GET /api/v1/doctors

- **Screen/feature:** Patient/guardian doctor directory.
- **Role and authentication:** Public. None (public).
- **Source:** DoctorController.java.getDoctors; DoctorService.
- **Prerequisites:** No database record needed for empty baseline; approved profile for populated result.
- **Integrations:** Member 3 — `VerificationGateway.isDoctorApproved`..
- **Parameters:** query specialization (string, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Searches locally approved doctors and checks authoritative approval during DTO mapping. Empty page works independently.
- **Success:** HTTP 200; PageResponse<DoctorProfileResponse>.
- **Errors:** 400 Invalid input or validation, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "doctorId": 1,
      "specialization": "General Medicine",
      "qualification": "Synthetic Test Qualification",
      "registrationNumber": "AAROVYA-TEST-DOC-201-001",
      "experienceYears": 5,
      "consultationFee": 550.0,
      "verificationStatus": "APPROVED",
      "createdAt": "2026-12-20T10:34:10.730184Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 04. GET /api/v1/doctors/{doctorId}

- **Screen/feature:** Patient/guardian doctor directory.
- **Role and authentication:** Public. None (public).
- **Source:** DoctorController.java.getDoctorById; DoctorService.
- **Prerequisites:** Approved local profile and authoritative approval; missing ID for negative test.
- **Integrations:** Member 3 — `VerificationGateway.isDoctorApproved`..
- **Parameters:** path doctorId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Returns approved doctor profile only after authoritative approval.
- **Success:** HTTP 200; DoctorProfileResponse.
- **Errors:** 400 Invalid input or validation, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "doctorId": 1,
  "specialization": "General Medicine",
  "qualification": "Synthetic Test Qualification",
  "registrationNumber": "AAROVYA-TEST-DOC-201-001",
  "experienceYears": 5,
  "consultationFee": 550.0,
  "verificationStatus": "APPROVED",
  "createdAt": "2026-12-20T10:34:10.730184Z"
}
```

### 05. POST /api/v1/doctors/me/availability

- **Screen/feature:** Doctor schedule and patient slot selection.
- **Role and authentication:** DOCTOR, own approved profile. Bearer JWT.
- **Source:** DoctorAvailabilityController.java.createAvailability; AvailabilityService.
- **Prerequisites:** Approved own profile; future nonoverlapping interval.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** None..
- **Body and validation (AvailabilityRequest):** startTime (string — Start time is required; Start time must be in the future; format=date-time, required); endTime (string — End time is required; End time must be in the future; format=date-time, required); consultationMode (ConsultationMode — Consultation mode is required, required).
- **Cross-field rules:** End time must be after start time.

Synthetic request example:
```json
{
  "startTime": "2026-12-20T10:35:28+00:00",
  "endTime": "2026-12-20T11:05:28+00:00",
  "consultationMode": "ONLINE"
}
```

- **Business validation:** Creates a future slot after interval and overlap checks. Locks doctor for conflicting creation.
- **Success:** HTTP 201; AvailabilityResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "availabilityId": 1,
  "doctorId": 1,
  "startTime": "2026-12-20T10:35:28Z",
  "endTime": "2026-12-20T11:05:28Z",
  "consultationMode": "ONLINE",
  "status": "AVAILABLE"
}
```

### 06. GET /api/v1/doctors/{doctorId}/availability

- **Screen/feature:** Doctor schedule and patient slot selection.
- **Role and authentication:** Public. None (public).
- **Source:** DoctorAvailabilityController.java.getDoctorAvailability; AvailabilityService.
- **Prerequisites:** Approved doctor; future AVAILABLE slots.
- **Integrations:** Member 3 — `VerificationGateway.isDoctorApproved`..
- **Parameters:** path doctorId (integer — minimum=1; format=int64, required); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Reads future AVAILABLE slots for locally and authoritatively approved doctor.
- **Success:** HTTP 200; PageResponse<AvailabilityResponse>.
- **Errors:** 400 Invalid input or validation, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "availabilityId": 1,
      "doctorId": 1,
      "startTime": "2026-12-20T10:35:28Z",
      "endTime": "2026-12-20T11:05:28Z",
      "consultationMode": "ONLINE",
      "status": "AVAILABLE"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 5,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 07. DELETE /api/v1/availability/{availabilityId}

- **Screen/feature:** Doctor schedule and patient slot selection.
- **Role and authentication:** DOCTOR, own slot. Bearer JWT.
- **Source:** DoctorAvailabilityController.java.cancelAvailability; AvailabilityService.
- **Prerequisites:** Own separate future AVAILABLE slot from 05.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`..
- **Parameters:** path availabilityId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Locks slot and cancels an eligible future slot.
- **Success:** HTTP 204; Void.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

### 08. POST /api/v1/appointments

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** PATIENT or GUARDIAN with appointment permission. Bearer JWT.
- **Source:** AppointmentController.java.createAppointment; AppointmentService.
- **Prerequisites:** Active patient, approved doctor, future AVAILABLE slot, fee snapshot; create distinct bookings for branches.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.findPatientIdByUserId`, `IdentityGateway.findUserIdByPatientId`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** query patientId (integer — format=int64, optional).
- **Body and validation (AppointmentRequest):** availabilityId (integer — Availability ID is required; Availability ID must be positive; exclusiveMinimum=0; format=int64, required); reason (['string', 'null'] — Reason cannot exceed 2000 characters; maxLength=2000, optional).

Synthetic request example:
```json
{
  "availabilityId": 1,
  "reason": "Synthetic appointment"
}
```

- **Business validation:** Resolves patient, locks slot, checks doctor approval and captures fee, then reserves slot and creates a pending booking.
- **Success:** HTTP 201; AppointmentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "availabilityId": 1,
  "specialization": "General Medicine",
  "startTime": "2026-12-20T10:35:28Z",
  "endTime": "2026-12-20T11:05:28Z",
  "consultationMode": "ONLINE",
  "reason": "Synthetic appointment",
  "priceAtBooking": 550.0,
  "status": "REQUESTED",
  "version": 0,
  "createdAt": "2026-12-20T16:04:15.9187957+05:30",
  "updatedAt": "2026-12-20T16:04:15.9187957+05:30"
}
```

### 09. GET /api/v1/appointments

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** PATIENT, GUARDIAN or approved DOCTOR within scope. Bearer JWT.
- **Source:** AppointmentController.java.getAppointments; AppointmentService.
- **Prerequisites:** Active patient; empty baseline or own booking from 08.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.findPatientIdByUserId`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** query patientId (integer — format=int64, optional); query status (AppointmentStatus, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages own/delegated or assigned appointments. Doctor path verifies approval and patient access where applicable.
- **Success:** HTTP 200; PageResponse<AppointmentResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "appointmentId": 3,
      "patientId": 1001,
      "doctorId": 1,
      "availabilityId": 2,
      "specialization": "General Medicine",
      "startTime": "2026-12-20T12:35:28Z",
      "endTime": "2026-12-20T13:05:28Z",
      "consultationMode": "ONLINE",
      "reason": null,
      "priceAtBooking": 550.0,
      "status": "REQUESTED",
      "version": 0,
      "createdAt": "2026-12-20T10:34:16.500374Z",
      "updatedAt": "2026-12-20T10:34:16.500374Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 3,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 10. GET /api/v1/appointments/{appointmentId}

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR within scope. Bearer JWT.
- **Source:** AppointmentController.java.getAppointmentById; AppointmentService.
- **Prerequisites:** Own booking from 08; authorized patient.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path appointmentId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Reads appointment and applies ownership, delegation or assigned-doctor access.
- **Success:** HTTP 200; AppointmentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "availabilityId": 1,
  "specialization": "General Medicine",
  "startTime": "2026-12-20T10:35:28Z",
  "endTime": "2026-12-20T11:05:28Z",
  "consultationMode": "ONLINE",
  "reason": "Synthetic appointment",
  "priceAtBooking": 550.0,
  "status": "REQUESTED",
  "version": 0,
  "createdAt": "2026-12-20T10:34:15.918796Z",
  "updatedAt": "2026-12-20T10:34:15.918796Z"
}
```

### 11. POST /api/v1/appointments/{appointmentId}/reschedule

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** PATIENT or GUARDIAN within scope. Bearer JWT.
- **Source:** AppointmentController.java.rescheduleAppointment; AppointmentService.
- **Prerequisites:** Own eligible booking; second available slot; no incompatible payment.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.findUserIdByPatientId`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path appointmentId (integer — minimum=1; format=int64, required).
- **Body and validation (RescheduleRequest):** newAvailabilityId (integer — New availability ID is required; New availability ID must be positive; exclusiveMinimum=0; format=int64, required).

Synthetic request example:
```json
{
  "newAvailabilityId": 4
}
```

- **Business validation:** Locks old and replacement slots in order, checks times, eligibility, payment and price invariance, then moves booking.
- **Success:** HTTP 200; AppointmentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "appointmentId": 2,
  "patientId": 1001,
  "doctorId": 1,
  "availabilityId": 4,
  "specialization": "General Medicine",
  "startTime": "2026-12-20T14:35:28Z",
  "endTime": "2026-12-20T15:05:28Z",
  "consultationMode": "ONLINE",
  "reason": null,
  "priceAtBooking": 550.0,
  "status": "REQUESTED",
  "version": 1,
  "createdAt": "2026-12-20T10:34:16.428493Z",
  "updatedAt": "2026-12-20T16:04:17.3427152+05:30"
}
```

### 12. POST /api/v1/laboratories

- **Screen/feature:** Lab dashboard and catalog.
- **Role and authentication:** LABORATORY, active account. Bearer JWT.
- **Source:** LaboratoryController.java.createLaboratory; LaboratoryService.
- **Prerequisites:** Active lab account without existing lab membership; creates pending lab and manager.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`..
- **Parameters:** None..
- **Body and validation (LaboratoryRequest):** labName (string — Laboratory name is required; Laboratory name cannot exceed 200 characters; maxLength=200; minLength=1; pattern=\S, required); registrationNumber (string — Registration number is required; Registration number cannot exceed 100 characters; maxLength=100; minLength=1; pattern=\S, required); address (string — Laboratory address is required; Address cannot exceed 2000 characters; maxLength=2000; minLength=1; pattern=\S, required); contactNumber (string — Contact number is required; Contact number cannot exceed 20 characters; Invalid contact number format; maxLength=20; minLength=1; pattern=^\+?[0-9]{7,15}$, required).

Synthetic request example:
```json
{
  "labName": "AAROVYA Synthetic Lab",
  "registrationNumber": "AAROVYA-TEST-LAB-301-001",
  "address": "Synthetic Test Address",
  "contactNumber": "9999990000"
}
```

- **Business validation:** Creates a unique registration in PENDING state and active manager membership for its creator.
- **Success:** HTTP 201; LaboratoryResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "registrationNumber": "AAROVYA-TEST-LAB-301-001",
  "address": "Synthetic Test Address",
  "contactNumber": "9999990000",
  "verificationStatus": "PENDING",
  "createdAt": "2026-12-20T10:34:17.8083831Z"
}
```

### 13. GET /api/v1/laboratories

- **Screen/feature:** Patient/guardian lab directory.
- **Role and authentication:** Public. None (public).
- **Source:** LaboratoryController.java.getLaboratories; LaboratoryService.
- **Prerequisites:** Empty baseline; approved lab for populated result.
- **Integrations:** Member 3 — `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** query search (string, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Searches approved labs and invokes authoritative verification for each returned row.
- **Success:** HTTP 200; PageResponse<LaboratoryResponse>.
- **Errors:** 400 Invalid input or validation, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "labId": 1,
      "labName": "AAROVYA Synthetic Lab",
      "registrationNumber": "AAROVYA-TEST-LAB-301-001",
      "address": "Synthetic Test Address",
      "contactNumber": "9999990000",
      "verificationStatus": "APPROVED",
      "createdAt": "2026-12-20T10:34:17.808383Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 14. POST /api/v1/laboratories/me/tests

- **Screen/feature:** Lab dashboard and patient lab test selection.
- **Role and authentication:** LABORATORY manager, approved same lab. Bearer JWT.
- **Source:** LaboratoryController.java.createLabTest; LaboratoryService.
- **Prerequisites:** Approved lab and active manager from 12.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** query labId (integer — format=int64, optional).
- **Body and validation (LabTestRequest):** testName (string — Test name is required; Test name cannot exceed 200 characters; maxLength=200; minLength=1; pattern=\S, required); description (['string', 'null'] — Description cannot exceed 5000 characters; maxLength=5000, optional); price (number — Test price is required; Test price cannot be negative; Invalid test price format; minimum=0.0; maximum=9999999999.99, required).

Synthetic request example:
```json
{
  "testName": "Synthetic Lab Test",
  "description": "Test only",
  "price": 125
}
```

- **Business validation:** Validates manager and creates a priced catalog test.
- **Success:** HTTP 201; LabTestResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "testId": 1,
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "testName": "Synthetic Lab Test",
  "description": "Test only",
  "price": 125,
  "status": "ACTIVE"
}
```

### 15. GET /api/v1/laboratories/{labId}/tests

- **Screen/feature:** Lab dashboard and patient lab test selection.
- **Role and authentication:** Public. None (public).
- **Source:** LaboratoryController.java.getLaboratoryTests; LaboratoryService.
- **Prerequisites:** Approved lab and active tests from 14.
- **Integrations:** Member 3 — `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path labId (integer — minimum=1; format=int64, required); query search (string, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Lists active tests only for an approved laboratory.
- **Success:** HTTP 200; PageResponse<LabTestResponse>.
- **Errors:** 400 Invalid input or validation, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "testId": 1,
      "labId": 1,
      "labName": "AAROVYA Synthetic Lab",
      "testName": "Synthetic Lab Test",
      "description": "Test only",
      "price": 125.0,
      "status": "ACTIVE"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 16. PATCH /api/v1/lab-tests/{testId}

- **Screen/feature:** Lab dashboard and patient lab test selection.
- **Role and authentication:** LABORATORY manager, approved same lab. Bearer JWT.
- **Source:** LaboratoryController.java.updateLabTest; LaboratoryService.
- **Prerequisites:** Own approved lab, manager, test from 14.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path testId (integer — minimum=1; format=int64, required).
- **Body and validation (LabTestUpdateRequest):** testName (['string', 'null'] — Test name cannot exceed 200 characters; Test name cannot be blank; maxLength=200; pattern=[\s\S]*\S[\s\S]*, optional); description (['string', 'null'] — Description cannot exceed 5000 characters; maxLength=5000, optional); price (['number', 'null'] — Test price cannot be negative; Invalid test price format; minimum=0.0; maximum=9999999999.99, optional); status (LabTestStatus, optional).

Synthetic request example:
```json
{
  "price": 150
}
```

- **Business validation:** Updates a catalog test subject to field and state restrictions.
- **Success:** HTTP 200; LabTestResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "testId": 1,
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "testName": "Synthetic Lab Test",
  "description": "Test only",
  "price": 150,
  "status": "ACTIVE"
}
```

### 17. POST /api/v1/lab-bookings

- **Screen/feature:** LabTestRequests / patient or guardian booking.
- **Role and authentication:** PATIENT or GUARDIAN within scope, or LABORATORY on supported own-lab staff branch. Bearer JWT.
- **Source:** LabBookingController.java.createLabBooking; LabBookingService.
- **Prerequisites:** Approved lab, active test, authorized patient and booking date; use separate bookings for cancellation and specimen workflows.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.findPatientIdByUserId`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** query patientId (integer — format=int64, optional).
- **Body and validation (LabBookingRequest):** testId (integer — Lab test ID is required; Lab test ID must be positive; exclusiveMinimum=0; format=int64, required); bookingTime (string — Booking time is required; Booking time must be in the future; format=date-time, required).

Synthetic request example:
```json
{
  "testId": 1,
  "bookingTime": "2026-12-20T10:35:35+00:00"
}
```

- **Business validation:** Checks patient/test/lab eligibility, future booking time, ownership/scope and captures test price.
- **Success:** HTTP 201; LabBookingResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "bookingId": 1,
  "patientId": 1001,
  "testId": 1,
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "testName": "Synthetic Lab Test",
  "bookingTime": "2026-12-20T10:35:35Z",
  "priceAtBooking": 150.0,
  "status": "BOOKED",
  "createdAt": "2026-12-20T10:34:20.6802706Z"
}
```

### 18. GET /api/v1/lab-bookings

- **Screen/feature:** LabTestRequests / patient or guardian booking.
- **Role and authentication:** PATIENT, GUARDIAN or approved LABORATORY staff within scope. Bearer JWT.
- **Source:** LabBookingController.java.getLabBookings; LabBookingService.
- **Prerequisites:** Own patient scope; empty baseline or booking from 17.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.findPatientIdByUserId`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** query patientId (integer — format=int64, optional); query labId (integer — format=int64, optional); query status (LabBookingStatus, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages patient/delegated or lab-scoped rows and verifies staff role or patient access.
- **Success:** HTTP 200; PageResponse<LabBookingResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "bookingId": 2,
      "patientId": 1001,
      "testId": 1,
      "labId": 1,
      "labName": "AAROVYA Synthetic Lab",
      "testName": "Synthetic Lab Test",
      "bookingTime": "2026-12-20T12:35:35Z",
      "priceAtBooking": 150.0,
      "status": "BOOKED",
      "createdAt": "2026-12-20T10:34:21.036407Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 2,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 19. GET /api/v1/lab-bookings/{bookingId}

- **Screen/feature:** LabTestRequests / patient or guardian booking.
- **Role and authentication:** PATIENT, GUARDIAN or approved LABORATORY staff within scope. Bearer JWT.
- **Source:** LabBookingController.java.getLabBookingById; LabBookingService.
- **Prerequisites:** Authorized existing booking from 17.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path bookingId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Reads by booking ID and checks patient permission or same-lab staff membership.
- **Success:** HTTP 200; LabBookingResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "bookingId": 1,
  "patientId": 1001,
  "testId": 1,
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "testName": "Synthetic Lab Test",
  "bookingTime": "2026-12-20T10:35:35Z",
  "priceAtBooking": 150.0,
  "status": "BOOKED",
  "createdAt": "2026-12-20T10:34:20.680271Z"
}
```

### 20. POST /api/v1/payments/intents

- **Screen/feature:** Booking payment checkout and status.
- **Role and authentication:** PATIENT or GUARDIAN with payment and booking scope. Bearer JWT.
- **Source:** PaymentController.java.createPaymentIntent; PaymentOrderService.
- **Prerequisites:** Eligible owned positive-fee appointment or lab booking; mock provider and unique idempotency key.
- **Integrations:** Member 1, mock provider — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `PaymentGateway.createOrder`, `PaymentGateway.getProviderName`..
- **Parameters:** header Idempotency-Key (string — maxLength=200; minLength=1; pattern=\S, required).
- **Body and validation (PaymentIntentRequest):** bookingType (BookingType — Booking type is required, required); bookingId (integer — Booking ID is required; Booking ID must be positive; exclusiveMinimum=0; format=int64, required).

Synthetic request example:
```json
{
  "bookingType": "APPOINTMENT",
  "bookingId": 1
}
```

- **Business validation:** Requires Idempotency-Key, creates or resumes reservation, derives booking price, calls provider and saves order details.
- **Success:** HTTP 201; PaymentIntentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep submitted values on validation errors, update from the returned response and refresh related data after success. Preserve the idempotency key for payment retries.

Observed synthetic response example (page list shortened when needed):
```json
{
  "paymentId": 1,
  "bookingType": "APPOINTMENT",
  "bookingId": 1,
  "amount": 550.0,
  "currency": "INR",
  "status": "PENDING",
  "provider": "MOCK",
  "providerOrderId": "mock_order_06d6f309e7e933b184008c092487bbee",
  "checkoutKey": "mock_checkout",
  "amountInMinorUnits": 55000,
  "createdAt": "2026-12-20T10:34:22.003252Z"
}
```

### 21. GET /api/v1/payments/{paymentId}

- **Screen/feature:** Booking payment checkout and status.
- **Role and authentication:** PATIENT or GUARDIAN, payer and current scope. Bearer JWT.
- **Source:** PaymentController.java.getPaymentById; PaymentService.
- **Prerequisites:** Own payment from 20 and booking scope.
- **Integrations:** Member 1, mock provider — `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path paymentId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Reads payment after payer and underlying booking access checks.
- **Success:** HTTP 200; PaymentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "paymentId": 1,
  "payerId": 101,
  "bookingType": "APPOINTMENT",
  "bookingId": 1,
  "amount": 550.0,
  "currency": "INR",
  "providerReference": null,
  "status": "PENDING",
  "createdAt": "2026-12-20T10:34:22.003252Z",
  "updatedAt": "2026-12-20T10:34:22.052459Z"
}
```

### 22. POST /api/v1/payments/webhooks/{provider}

- **Screen/feature:** Booking payment checkout and status.
- **Role and authentication:** Provider signed request without bearer token. X-Payment-Signature, no JWT.
- **Source:** PaymentController.java.processWebhook; PaymentWebhookService.
- **Prerequisites:** MOCK provider, payment/order from 20, correctly signed raw body and unique event ID; use separate intent for checkout.
- **Integrations:** mock provider — `PaymentGateway.getProviderName`, `PaymentGateway.verifyWebhook`..
- **Parameters:** path provider (string, required); header X-Payment-Signature (string — pattern=^[A-Fa-f0-9]{64}$, required).
- **Body and validation (MockWebhookPayload):** eventId (string — maxLength=200; minLength=1, required); providerOrderId (string — maxLength=200; pattern=^mock_order_, required); providerPaymentId (string — maxLength=200; pattern=^mock_pay_, required); currency (string — enum=['INR'], required); status (string — enum=['SUCCESS', 'FAILED', 'REFUNDED', 'IGNORED'], required); amountInMinorUnits (integer — minimum=1; maximum=999999999999; format=int64, required).

Synthetic request example:
```json
{
  "eventId": "api-test-payment-event-1",
  "providerOrderId": "mock_order_06d6f309e7e933b184008c092487bbee",
  "providerPaymentId": "mock_pay_api_test_1",
  "currency": "INR",
  "status": "SUCCESS",
  "amountInMinorUnits": 55000
}
```

- **Business validation:** Verifies raw JSON signature through configured gateway, matches order, deduplicates events and applies allowed payment state changes.
- **Success:** HTTP 200; PaymentWebhookService.WebhookResult.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "paymentId": 1,
  "eventId": "api-test-payment-event-1",
  "paymentStatus": "SUCCESS",
  "eventStatus": "PROCESSED",
  "duplicate": false
}
```

### 23. POST /api/v1/payments/{paymentId}/mock-checkout

- **Screen/feature:** Booking payment checkout and status.
- **Role and authentication:** PATIENT or GUARDIAN, payer and current scope. Bearer JWT.
- **Source:** PaymentController.java.completeMockCheckout; MockCheckoutService.
- **Prerequisites:** Separate eligible pending mock payment from 20; payer scope.
- **Integrations:** Member 1, mock provider — `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `PaymentGateway.getProviderName`, `PaymentGateway.verifyWebhook`..
- **Parameters:** path paymentId (integer — minimum=1; format=int64, required).
- **Body and validation (MockCheckoutRequest):** successful (boolean — Checkout outcome is required, required).

Synthetic request example:
```json
{
  "successful": true
}
```

- **Business validation:** Development mock completes an eligible mock order through the webhook state processing service.
- **Success:** HTTP 200; PaymentWebhookService.WebhookResult.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "paymentId": 2,
  "eventId": "mock_event_ce46abbbca74351d9078c55591c5ef24",
  "paymentStatus": "SUCCESS",
  "eventStatus": "PROCESSED",
  "duplicate": false
}
```

### 24. POST /api/v1/appointments/{appointmentId}/confirm

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** AppointmentController.java.confirmAppointment; AppointmentService.
- **Prerequisites:** Assigned approved doctor with patient grant; REQUESTED appointment; payment success if fee applies.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.findUserIdByPatientId`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path appointmentId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Requires eligible appointment and future booked slot, applicable payment and doctor access before confirmation.
- **Success:** HTTP 200; AppointmentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "availabilityId": 1,
  "specialization": "General Medicine",
  "startTime": "2026-12-20T10:35:28Z",
  "endTime": "2026-12-20T11:05:28Z",
  "consultationMode": "ONLINE",
  "reason": "Synthetic appointment",
  "priceAtBooking": 550.0,
  "status": "CONFIRMED",
  "version": 1,
  "createdAt": "2026-12-20T10:34:15.918796Z",
  "updatedAt": "2026-12-20T16:04:24.3704717+05:30"
}
```

### 25. POST /api/v1/appointments/{appointmentId}/cancel

- **Screen/feature:** AppointmentsFollowups / DoctorAppointments.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR within scope. Bearer JWT.
- **Source:** AppointmentController.java.cancelAppointment; AppointmentService.
- **Prerequisites:** Separate cancellable appointment, authorized actor; no incompatible payment or consultation.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.findUserIdByPatientId`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path appointmentId (integer — minimum=1; format=int64, required).
- **Body and validation (CancelRequest):** reason (string — Cancellation reason is required; Cancellation reason cannot exceed 500 characters; maxLength=500; minLength=1; pattern=\S, required).

Synthetic request example:
```json
{
  "reason": "Synthetic cancellation"
}
```

- **Business validation:** Requires cancellable future booking and settled payment condition, then releases slot if eligible.
- **Success:** HTTP 200; AppointmentResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "appointmentId": 3,
  "patientId": 1001,
  "doctorId": 1,
  "availabilityId": 2,
  "specialization": "General Medicine",
  "startTime": "2026-12-20T12:35:28Z",
  "endTime": "2026-12-20T13:05:28Z",
  "consultationMode": "ONLINE",
  "reason": null,
  "priceAtBooking": 550.0,
  "status": "CANCELLED",
  "version": 1,
  "createdAt": "2026-12-20T10:34:16.500374Z",
  "updatedAt": "2026-12-20T16:04:24.8829118+05:30"
}
```

### 26. POST /api/v1/appointments/{appointmentId}/consultations

- **Screen/feature:** DoctorAppointments / patient consultation view.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** ConsultationController.java.startConsultation; ConsultationService.
- **Prerequisites:** Confirmed booking from 24; assigned approved doctor, consent.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path appointmentId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Starts a consultation for an eligible confirmed appointment and enforces one consultation per booking.
- **Success:** HTTP 201; ConsultationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "consultationId": 1,
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "consultationMode": "ONLINE",
  "status": "OPEN",
  "startedAt": "2026-12-20T10:35:29.9908297Z",
  "completedAt": null,
  "createdAt": "2026-12-20T16:05:30.0007525+05:30"
}
```

### 27. GET /api/v1/consultations/{consultationId}

- **Screen/feature:** DoctorAppointments / patient consultation view.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR within scope. Bearer JWT.
- **Source:** ConsultationController.java.getConsultationById; ConsultationService.
- **Prerequisites:** Existing consultation from 26 and authorized participant.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Checks consultation participant and current relationship access.
- **Success:** HTTP 200; ConsultationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "consultationId": 1,
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "consultationMode": "ONLINE",
  "status": "OPEN",
  "startedAt": "2026-12-20T10:35:29.99083Z",
  "completedAt": null,
  "createdAt": "2026-12-20T10:35:30.000753Z"
}
```

### 28. POST /api/v1/consultations/{consultationId}/messages

- **Screen/feature:** DoctorAppointments / patient consultation view.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR with message permission. Bearer JWT.
- **Source:** ConsultationController.java.sendMessage; ConsultationService.
- **Prerequisites:** Open consultation and authorized participant.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required).
- **Body and validation (ConsultationMessageRequest):** message (string — Message is required; Message cannot exceed 5000 characters; maxLength=5000; minLength=1; pattern=\S, required).

Synthetic request example:
```json
{
  "message": "Synthetic message"
}
```

- **Business validation:** Requires active consultation and participant access, validates message and audits the write.
- **Success:** HTTP 201; ConsultationMessageResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "messageId": 1,
  "consultationId": 1,
  "senderId": 101,
  "message": "Synthetic message",
  "sentAt": "2026-12-20T10:35:30.7281287Z"
}
```

### 29. GET /api/v1/consultations/{consultationId}/messages

- **Screen/feature:** DoctorAppointments / patient consultation view.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR with read permission. Bearer JWT.
- **Source:** ConsultationController.java.getMessages; ConsultationService.
- **Prerequisites:** Existing consultation and authorized participant; message from 28.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages messages after resolving consultation and participant access.
- **Success:** HTTP 200; PageResponse<ConsultationMessageResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "messageId": 1,
      "consultationId": 1,
      "senderId": 101,
      "message": "Synthetic message",
      "sentAt": "2026-12-20T10:35:30.728129Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 30. POST /api/v1/consultations/{consultationId}/notes

- **Screen/feature:** Doctor consultation clinical documentation.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** ClinicalNoteController.java.createClinicalNote; ClinicalNoteService.
- **Prerequisites:** Eligible consultation; assigned approved doctor, consent.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required).
- **Body and validation (ClinicalNoteRequest):** notes (string — Clinical notes are required; Clinical notes cannot exceed 20000 characters; maxLength=20000; minLength=1; pattern=\S, required); previousNoteId (['integer', 'null'] — Previous note ID must be positive; exclusiveMinimum=0; format=int64, optional).

Synthetic request example:
```json
{
  "notes": "Synthetic clinical note"
}
```

- **Business validation:** Creates draft or amendment under eligible consultation state and version lineage.
- **Success:** HTTP 201; ClinicalNoteResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "noteId": 1,
  "consultationId": 1,
  "doctorId": 1,
  "previousNoteId": null,
  "notes": "Synthetic clinical note",
  "status": "DRAFT",
  "finalizedAt": null,
  "createdAt": "2026-12-20T10:35:31.4982017Z"
}
```

### 31. POST /api/v1/consultation-notes/{noteId}/finalize

- **Screen/feature:** Doctor consultation clinical documentation.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** ClinicalNoteController.java.finalizeClinicalNote; ClinicalNoteService.
- **Prerequisites:** Own draft note from 30 with eligible consultation.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path noteId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Locks and finalizes eligible draft, validating amendment lineage and consultation state.
- **Success:** HTTP 200; ClinicalNoteResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "noteId": 1,
  "consultationId": 1,
  "doctorId": 1,
  "previousNoteId": null,
  "notes": "Synthetic clinical note",
  "status": "FINALIZED",
  "finalizedAt": "2026-12-20T10:35:31.9676813Z",
  "createdAt": "2026-12-20T10:35:31.498202Z"
}
```

### 32. POST /api/v1/consultations/{consultationId}/prescriptions

- **Screen/feature:** DoctorPrescriptions / PrescriptionManagement.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** PrescriptionController.java.createPrescription; PrescriptionService.
- **Prerequisites:** Eligible consultation; assigned approved doctor with consent; prescription items.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required).
- **Body and validation (PrescriptionRequest):** previousPrescriptionId (['integer', 'null'] — Previous prescription ID must be positive; exclusiveMinimum=0; format=int64, optional); instructions (['string', 'null'] — Instructions cannot exceed 5000 characters; maxLength=5000, optional); items (array of PrescriptionItemRequest — At least one medicine is required; A prescription cannot contain more than 50 medicines; minItems=1; maxItems=50, required).

Synthetic request example:
```json
{
  "items": [
    {
      "medicineName": "Synthetic medicine",
      "dosage": "1 test unit",
      "frequency": "DAILY",
      "duration": "7 days",
      "instructions": "synthetic"
    }
  ]
}
```

- **Business validation:** Issues version-aware prescription with validated items in the consultation context.
- **Success:** HTTP 201; PrescriptionResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "prescriptionId": 1,
  "consultationId": 1,
  "doctorId": 1,
  "patientId": 1001,
  "previousPrescriptionId": null,
  "instructions": null,
  "status": "ISSUED",
  "issuedAt": "2026-12-20T10:35:32.5679151Z",
  "items": [
    {
      "itemId": 1,
      "medicineName": "Synthetic medicine",
      "dosage": "1 test unit",
      "frequency": "DAILY",
      "duration": "7 days",
      "instructions": "synthetic"
    }
  ]
}
```

### 33. GET /api/v1/consultations/{consultationId}/prescriptions

- **Screen/feature:** DoctorPrescriptions / PrescriptionManagement.
- **Role and authentication:** PATIENT, GUARDIAN or assigned DOCTOR within scope. Bearer JWT.
- **Source:** PrescriptionController.java.getPrescriptions; PrescriptionService.
- **Prerequisites:** Authorized consultation; issued prescription for populated positive result.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages prescriptions within authorized consultation and loads item details.
- **Success:** HTTP 200; PageResponse<PrescriptionResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "prescriptionId": 1,
      "consultationId": 1,
      "doctorId": 1,
      "patientId": 1001,
      "previousPrescriptionId": null,
      "instructions": null,
      "status": "ISSUED",
      "issuedAt": "2026-12-20T10:35:32.567915Z",
      "items": [
        {
          "itemId": 1,
          "medicineName": "Synthetic medicine",
          "dosage": "1 test unit",
          "frequency": "DAILY",
          "duration": "7 days",
          "instructions": "synthetic"
        }
      ]
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 34. POST /api/v1/consultations/{consultationId}/close

- **Screen/feature:** DoctorAppointments / patient consultation view.
- **Role and authentication:** DOCTOR, assigned and approved. Bearer JWT.
- **Source:** ConsultationController.java.closeConsultation; ConsultationService.
- **Prerequisites:** Open consultation; assigned approved doctor with consent.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasDoctorAccess`, `VerificationGateway.isDoctorApproved`..
- **Parameters:** path consultationId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Locks consultation/appointment, applies closure guards, completes both states and audits.
- **Success:** HTTP 200; ConsultationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "consultationId": 1,
  "appointmentId": 1,
  "patientId": 1001,
  "doctorId": 1,
  "consultationMode": "ONLINE",
  "status": "COMPLETED",
  "startedAt": "2026-12-20T10:35:29.99083Z",
  "completedAt": "2026-12-20T10:35:33.3315136Z",
  "createdAt": "2026-12-20T10:35:30.000753Z"
}
```

### 35. POST /api/v1/lab-bookings/{bookingId}/cancel

- **Screen/feature:** LabTestRequests / patient or guardian booking.
- **Role and authentication:** PATIENT, GUARDIAN or LABORATORY manager within scope. Bearer JWT.
- **Source:** LabBookingController.java.cancelLabBooking; LabBookingService.
- **Prerequisites:** Separate cancellable booking, authorized scope; no incompatible payment or specimen.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path bookingId (integer — minimum=1; format=int64, required).
- **Body and validation (CancelRequest):** reason (string — Cancellation reason is required; Cancellation reason cannot exceed 500 characters; maxLength=500; minLength=1; pattern=\S, required).

Synthetic request example:
```json
{
  "reason": "Synthetic cancellation"
}
```

- **Business validation:** Validates state and latest payment before cancelling an eligible booking.
- **Success:** HTTP 200; LabBookingResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "bookingId": 2,
  "patientId": 1001,
  "testId": 1,
  "labId": 1,
  "labName": "AAROVYA Synthetic Lab",
  "testName": "Synthetic Lab Test",
  "bookingTime": "2026-12-20T12:35:35Z",
  "priceAtBooking": 150.0,
  "status": "CANCELLED",
  "createdAt": "2026-12-20T10:34:21.036407Z"
}
```

### 36. POST /api/v1/lab-bookings/{bookingId}/specimens

- **Screen/feature:** LabTestRequests specimen intake.
- **Role and authentication:** LABORATORY manager or technician, approved same lab. Bearer JWT.
- **Source:** LabBookingController.java.collectSpecimen; LabBookingService.
- **Prerequisites:** Eligible paid/free booking, approved lab, manager or technician.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path bookingId (integer — minimum=1; format=int64, required).
- **Body and validation (SpecimenRequest):** specimenCode (string — Specimen code is required; Specimen code cannot exceed 100 characters; Invalid specimen code format; maxLength=100; minLength=1; pattern=^[A-Za-z0-9_-]+$, required); specimenType (string — Specimen type is required; Specimen type cannot exceed 50 characters; maxLength=50; minLength=1; pattern=\S, required).

Synthetic request example:
```json
{
  "specimenCode": "AAROVYA-SPEC-001",
  "specimenType": "SYNTHETIC"
}
```

- **Business validation:** Requires eligible booking and applicable payment, saves a unique specimen and advances booking state.
- **Success:** HTTP 201; SpecimenResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "specimenId": 1,
  "bookingId": 1,
  "specimenCode": "AAROVYA-SPEC-001",
  "specimenType": "SYNTHETIC",
  "collectedBy": 303,
  "collectedAt": "2026-12-20T10:35:36.7125955Z",
  "status": "COLLECTED"
}
```

### 37. POST /api/v1/lab-bookings/{bookingId}/results

- **Screen/feature:** LabUploadReport / LabReportVerification / patient result detail.
- **Role and authentication:** LABORATORY technician or manager, approved same lab. Bearer JWT.
- **Source:** LabResultController.java.createLabResult; LabResultService.
- **Prerequisites:** Eligible collected specimen/booking; approved lab, technician or manager.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path bookingId (integer — minimum=1; format=int64, required).
- **Body and validation (LabResultRequest):** resultData (object — Result data is required; Result data cannot exceed 100 top-level fields; maxProperties=100, required); previousResultId (['integer', 'null'] — Previous result ID must be positive; exclusiveMinimum=0; format=int64, optional).

Synthetic request example:
```json
{
  "resultData": {
    "syntheticValue": 10,
    "units": "test"
  }
}
```

- **Business validation:** Creates draft for eligible booking/specimen or revision chain, with JSON object and applicable state updates.
- **Success:** HTTP 201; LabResultResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "resultId": 1,
  "bookingId": 1,
  "patientId": 1001,
  "labId": 1,
  "testId": 1,
  "testName": "Synthetic Lab Test",
  "recordVersionId": null,
  "previousResultId": null,
  "resultData": {
    "syntheticValue": 10,
    "units": "test"
  },
  "status": "DRAFT",
  "createdBy": 303,
  "validatedBy": null,
  "validatedAt": null,
  "publishedAt": null,
  "createdAt": "2026-12-20T10:35:37.5139195Z"
}
```

### 38. POST /api/v1/lab-results/{resultId}/validate

- **Screen/feature:** LabUploadReport / LabReportVerification / patient result detail.
- **Role and authentication:** LABORATORY validator, approved same lab and different creator. Bearer JWT.
- **Source:** LabResultController.java.validateLabResult; LabResultService.
- **Prerequisites:** Draft result from 37; approved lab, distinct validator membership.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path resultId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Transitions draft to validated after state and separation-of-duties checks.
- **Success:** HTTP 200; LabResultResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "resultId": 1,
  "bookingId": 1,
  "patientId": 1001,
  "labId": 1,
  "testId": 1,
  "testName": "Synthetic Lab Test",
  "recordVersionId": null,
  "previousResultId": null,
  "resultData": {
    "units": "test",
    "syntheticValue": 10
  },
  "status": "VALIDATED",
  "createdBy": 303,
  "validatedBy": 302,
  "validatedAt": "2026-12-20T10:35:38.0243215Z",
  "publishedAt": null,
  "createdAt": "2026-12-20T10:35:37.51392Z"
}
```

### 39. POST /api/v1/lab-results/{resultId}/publish

- **Screen/feature:** LabUploadReport / LabReportVerification / patient result detail.
- **Role and authentication:** LABORATORY validator or manager, approved same lab. Bearer JWT.
- **Source:** LabResultController.java.publishLabResult; LabResultService.
- **Prerequisites:** Validated result from 38; approved lab, publication adapter.
- **Integrations:** Member 1, Member 3 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `MedicalRecordGateway.publishLabResult`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path resultId (integer — minimum=1; format=int64, required).
- **Body and validation (PublishResultRequest):** idempotencyKey (string — Idempotency key is required; Idempotency key cannot exceed 200 characters; maxLength=200; minLength=1; pattern=\S, required).

Synthetic request example:
```json
{
  "idempotencyKey": "api-test-publication-1"
}
```

- **Business validation:** Checks validated result, publishes to MedicalRecordGateway, records version, and updates relevant rows.
- **Success:** HTTP 200; LabResultResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "resultId": 1,
  "bookingId": 1,
  "patientId": 1001,
  "labId": 1,
  "testId": 1,
  "testName": "Synthetic Lab Test",
  "recordVersionId": 1,
  "previousResultId": null,
  "resultData": {
    "units": "test",
    "syntheticValue": 10
  },
  "status": "PUBLISHED",
  "createdBy": 303,
  "validatedBy": 302,
  "validatedAt": "2026-12-20T10:35:38.024322Z",
  "publishedAt": "2026-12-20T10:35:38.5714357Z",
  "createdAt": "2026-12-20T10:35:37.51392Z"
}
```

### 40. GET /api/v1/lab-results/{resultId}

- **Screen/feature:** LabUploadReport / LabReportVerification / patient result detail.
- **Role and authentication:** PATIENT or GUARDIAN within scope, or approved LABORATORY staff. Bearer JWT.
- **Source:** LabResultController.java.getLabResultById; LabResultService.
- **Prerequisites:** Existing result; published for patient-facing positive test; authorized scope.
- **Integrations:** Member 1, Member 3 — `IdentityGateway.isUserActive`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`, `VerificationGateway.isLaboratoryApproved`..
- **Parameters:** path resultId (integer — minimum=1; format=int64, required).
- **Body:** None.

- **Business validation:** Applies same-lab staff checks or patient/delegated access and published-result visibility.
- **Success:** HTTP 200; LabResultResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure, 503 Required integration temporarily unavailable.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "resultId": 1,
  "bookingId": 1,
  "patientId": 1001,
  "labId": 1,
  "testId": 1,
  "testName": "Synthetic Lab Test",
  "recordVersionId": 1,
  "previousResultId": null,
  "resultData": {
    "units": "test",
    "syntheticValue": 10
  },
  "status": "PUBLISHED",
  "createdBy": 303,
  "validatedBy": 302,
  "validatedAt": "2026-12-20T10:35:38.024322Z",
  "publishedAt": "2026-12-20T10:35:38.571436Z",
  "createdAt": "2026-12-20T10:35:37.51392Z"
}
```

### 41. POST /api/v1/patients/{patientId}/medications

- **Screen/feature:** PrescriptionManagement and medication tracking.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.createMedication; MedicationService.
- **Prerequisites:** Active patient 101/1001; manual source; prescription-linked branch needs 32.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path patientId (integer — minimum=1; format=int64, required).
- **Body and validation (MedicationRequest):** prescriptionItemId (['integer', 'null'] — Prescription item ID must be positive; exclusiveMinimum=0; format=int64, optional); medicineName (['string', 'null'] — Medicine name cannot exceed 200 characters; maxLength=200, optional); dosage (['string', 'null'] — Dosage cannot exceed 100 characters; maxLength=100, optional); source (MedicationSource — Medication source is required, required); startDate (string — Start date is required; format=date, required); endDate (['string', 'null'] — format=date, optional).
- **Cross-field rules:** End date cannot be before start date; Invalid medication source or medication details; PRESCRIPTION requires an item ID and no manual name or dosage; PATIENT_REPORTED requires nonblank name and dosage and no prescription item ID..

Synthetic request example:
```json
{
  "source": "PRESCRIPTION",
  "prescriptionItemId": 1,
  "startDate": "2026-12-20"
}
```

- **Business validation:** Creates manual or prescription-derived entry and checks linkage to patient for prescription sources.
- **Success:** HTTP 201; MedicationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "medicationId": 1,
  "patientId": 1001,
  "prescriptionItemId": 1,
  "medicineName": "Synthetic medicine",
  "dosage": "1 test unit",
  "source": "PRESCRIPTION",
  "startDate": "2026-12-20",
  "endDate": null,
  "status": "ACTIVE",
  "createdAt": "2026-12-20T10:35:39.5290518Z"
}
```

### 42. GET /api/v1/patients/{patientId}/medications

- **Screen/feature:** PrescriptionManagement and medication tracking.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.getMedications; MedicationService.
- **Prerequisites:** Own patient scope; medication from 41 for populated result.
- **Integrations:** Member 1 — `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path patientId (integer — minimum=1; format=int64, required); query status (MedicationStatus, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages patient medications by optional status.
- **Success:** HTTP 200; PageResponse<MedicationResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "medicationId": 1,
      "patientId": 1001,
      "prescriptionItemId": 1,
      "medicineName": "Synthetic medicine",
      "dosage": "1 test unit",
      "source": "PRESCRIPTION",
      "startDate": "2026-12-20",
      "endDate": null,
      "status": "ACTIVE",
      "createdAt": "2026-12-20T10:35:39.529052Z"
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 43. PATCH /api/v1/medications/{medicationId}

- **Screen/feature:** PrescriptionManagement and medication tracking.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.updateMedication; MedicationService.
- **Prerequisites:** Own eligible medication from 41.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path medicationId (integer — minimum=1; format=int64, required).
- **Body and validation (MedicationUpdateRequest):** medicineName (['string', 'null'] — Medicine name cannot exceed 200 characters; Medicine name cannot be blank; maxLength=200; pattern=[\s\S]*\S[\s\S]*, optional); dosage (['string', 'null'] — Dosage cannot exceed 100 characters; Dosage cannot be blank; maxLength=100; pattern=[\s\S]*\S[\s\S]*, optional); endDate (['string', 'null'] — format=date, optional); status (MedicationStatus, optional).

Synthetic request example:
```json
{
  "endDate": "2026-12-27"
}
```

- **Business validation:** Updates eligible details and handles terminal-medication effects on schedules and reminders.
- **Success:** HTTP 200; MedicationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "medicationId": 1,
  "patientId": 1001,
  "prescriptionItemId": 1,
  "medicineName": "Synthetic medicine",
  "dosage": "1 test unit",
  "source": "PRESCRIPTION",
  "startDate": "2026-12-20",
  "endDate": "2026-12-27",
  "status": "ACTIVE",
  "createdAt": "2026-12-20T10:35:39.529052Z"
}
```

### 44. POST /api/v1/medications/{medicationId}/schedules

- **Screen/feature:** Patient/guardian medication schedule.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.createSchedule; MedicationService.
- **Prerequisites:** Own active medication, valid recurrence, date and timezone.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path medicationId (integer — minimum=1; format=int64, required).
- **Body and validation (MedicationScheduleRequest):** doseTime (string — Dose time is required, required); timezone (string — Timezone is required; Timezone cannot exceed 50 characters; maxLength=50; minLength=1; pattern=\S, required); frequency (string — Frequency is required; Frequency cannot exceed 50 characters; Only DAILY frequency is supported in MVP; maxLength=50; minLength=1; pattern=DAILY, required); effectiveFrom (string — Effective from date is required; format=date, required); effectiveUntil (['string', 'null'] — format=date, optional).
- **Cross-field rules:** Invalid timezone; Effective until cannot be before effective from.

Synthetic request example:
```json
{
  "doseTime": "00:01:00",
  "timezone": "UTC",
  "frequency": "DAILY",
  "effectiveFrom": "2026-12-20",
  "effectiveUntil": "2026-12-27"
}
```

- **Business validation:** Checks active medication, effective dates, IANA timezone and schedule overlap.
- **Success:** HTTP 201; MedicationScheduleResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "scheduleId": 1,
  "medicationId": 1,
  "previousScheduleId": null,
  "doseTime": "00:01:00",
  "timezone": "UTC",
  "frequency": "DAILY",
  "effectiveFrom": "2026-12-20",
  "effectiveUntil": "2026-12-27",
  "status": "ACTIVE"
}
```

### 45. PATCH /api/v1/medication-schedules/{scheduleId}

- **Screen/feature:** Patient/guardian medication schedule.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.updateSchedule; MedicationService.
- **Prerequisites:** Own eligible schedule from 44.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path scheduleId (integer — minimum=1; format=int64, required).
- **Body and validation (MedicationScheduleUpdateRequest):** doseTime (['string', 'null'] — Local wall-clock time, HH:mm[:ss], optional); timezone (['string', 'null'] — Timezone cannot exceed 50 characters; maxLength=50, optional); frequency (['string', 'null'] — Frequency cannot exceed 50 characters; Only DAILY frequency is supported in MVP; maxLength=50; pattern=DAILY, optional); effectiveFrom (['string', 'null'] — format=date, optional); effectiveUntil (['string', 'null'] — format=date, optional); status (ScheduleStatus, optional).
- **Cross-field rules:** Invalid timezone; Effective until cannot be before effective from.

Synthetic request example:
```json
{
  "doseTime": "01:01:00",
  "effectiveFrom": "2026-12-21"
}
```

- **Business validation:** Revises schedule with effective bounds and cancels affected pending reminders.
- **Success:** HTTP 200; MedicationScheduleResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "scheduleId": 2,
  "medicationId": 1,
  "previousScheduleId": 1,
  "doseTime": "01:01:00",
  "timezone": "UTC",
  "frequency": "DAILY",
  "effectiveFrom": "2026-12-21",
  "effectiveUntil": "2026-12-27",
  "status": "ACTIVE"
}
```

### 46. GET /api/v1/patients/{patientId}/dose-events

- **Screen/feature:** Medication adherence timeline.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.getDoseEvents; MedicationService.
- **Prerequisites:** Own patient scope, schedule from 44/45 and valid bounded date range.
- **Integrations:** Member 1 — `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path patientId (integer — minimum=1; format=int64, required); query fromDate (string — format=date, required); query toDate (string — format=date, required); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Projects scheduled dose occurrences for date range and joins existing reports before paging.
- **Success:** HTTP 200; PageResponse<DoseEventResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 500 Unexpected failure.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "doseReportId": null,
      "scheduleId": 1,
      "medicationId": 1,
      "patientId": 1001,
      "medicineName": "Synthetic medicine",
      "dosage": "1 test unit",
      "timezone": "UTC",
      "scheduledAt": "2026-12-20T00:01:00Z",
      "doseStatus": "UNREPORTED",
      "reportedAt": null,
      "notes": null
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 2,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 47. POST /api/v1/medication-schedules/{scheduleId}/dose-reports

- **Screen/feature:** Patient/guardian dose reporting.
- **Role and authentication:** PATIENT or GUARDIAN with medication permission. Bearer JWT.
- **Source:** MedicationController.java.reportDose; MedicationService.
- **Prerequisites:** Own eligible schedule and valid occurrence from 46.
- **Integrations:** Member 1 — `AuditGateway.record`, `IdentityGateway.isUserActive`, `IdentityGateway.patientExists`, `PatientAccessGateway.hasGuardianAccess`, `PatientAccessGateway.isPatientOwner`..
- **Parameters:** path scheduleId (integer — minimum=1; format=int64, required).
- **Body and validation (DoseReportRequest):** scheduledAt (string — Scheduled dose time is required; Future doses cannot be reported; format=date-time, required); doseStatus (DoseStatus — Dose status is required, required); notes (['string', 'null'] — Notes cannot exceed 2000 characters; maxLength=2000, optional).

Synthetic request example:
```json
{
  "scheduledAt": "2026-12-20T00:01:00Z",
  "doseStatus": "TAKEN",
  "notes": "Synthetic dose"
}
```

- **Business validation:** Validates occurrence against saved schedule and reporting window, and prevents duplicate occurrence report.
- **Success:** HTTP 200; DoseReportResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 409 Business/state/uniqueness conflict, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "doseReportId": 1,
  "scheduleId": 1,
  "medicationId": 1,
  "patientId": 1001,
  "medicineName": "Synthetic medicine",
  "scheduledAt": "2026-12-20T00:01:00Z",
  "reportedBy": 101,
  "doseStatus": "TAKEN",
  "reportedAt": "2026-12-20T10:35:42.5416075Z",
  "notes": "Synthetic dose"
}
```

### 48. GET /api/v1/notifications

- **Screen/feature:** NotificationsPage / NotificationContext.
- **Role and authentication:** Authenticated active recipient. Bearer JWT.
- **Source:** NotificationController.java.getNotifications; NotificationService.
- **Prerequisites:** Active recipient; empty baseline or synthetic stored notification; appointment/payment events or authorized fixture.
- **Integrations:** Member 1 — `IdentityGateway.isUserActive`..
- **Parameters:** query notificationType (NotificationType, optional); query isRead (boolean, optional); query page (integer — minimum=0; format=int32, optional, default 0); query size (integer — minimum=1; maximum=100; format=int32, optional, default 20).
- **Body:** None.

- **Business validation:** Pages own notifications filtered by type/read state.
- **Success:** HTTP 200; PageResponse<NotificationResponse>.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 500 Unexpected failure.
- **UI handling:** Show a loading state while querying, then render returned data or an empty state. Retain user filters and handle pagination.

Observed synthetic response example (page list shortened when needed):
```json
{
  "content": [
    {
      "notificationId": 21,
      "userId": 101,
      "title": "Lab Result Available",
      "message": "A laboratory result is available in your healthcare account. Please sign in to view it.",
      "notificationType": "LAB_RESULT",
      "isRead": false,
      "createdAt": "2026-12-20T10:35:38.607153Z",
      "readAt": null
    }
  ],
  "page": 0,
  "size": 20,
  "totalElements": 16,
  "totalPages": 1,
  "first": true,
  "last": true,
  "hasNext": false,
  "hasPrevious": false
}
```

### 49. PATCH /api/v1/notifications/{notificationId}

- **Screen/feature:** NotificationsPage / NotificationContext.
- **Role and authentication:** Authenticated active recipient. Bearer JWT.
- **Source:** NotificationController.java.markAsRead; NotificationService.
- **Prerequisites:** Existing notification owned by active recipient; synthetic fixture or event from earlier workflow.
- **Integrations:** Member 1 — `IdentityGateway.isUserActive`..
- **Parameters:** path notificationId (integer — minimum=1; format=int64, required).
- **Body and validation (NotificationReadRequest):** isRead (boolean — Read status is required; Notification can only be marked as read; enum=[True], required).
- **Cross-field rules:** Notification can only be marked as read.

Synthetic request example:
```json
{
  "isRead": true
}
```

- **Business validation:** Locks own row and marks read idempotently with a read timestamp.
- **Success:** HTTP 200; NotificationResponse.
- **Errors:** 400 Invalid input or validation, 401 Missing, invalid or expired access JWT, 403 Forbidden role, access scope or signature, 404 Resource unavailable, 415 Unsupported content type, 500 Unexpected failure.
- **UI handling:** Disable repeat submission while pending, keep form state on validation errors, handle conflicts by refreshing the underlying record, and refresh related views on success.

Observed synthetic response example (page list shortened when needed):
```json
{
  "notificationId": 21,
  "userId": 101,
  "title": "Lab Result Available",
  "message": "A laboratory result is available in your healthcare account. Please sign in to view it.",
  "notificationType": "LAB_RESULT",
  "isRead": true,
  "createdAt": "2026-12-20T10:35:38.607153Z",
  "readAt": "2026-12-20T10:35:43.4348513Z"
}
```


