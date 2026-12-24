package com.aarovya.record.integration;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;

import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.admin.enums.AdminPermission;
import com.aarovya.record.dto.request.RecordShareRequest;
import com.aarovya.record.dto.response.RecordConsentResponse;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;

/** Contract to be implemented using Member 1's shared services. */
public interface RecordIntegration {

    Long currentUserId();

    // Apply the role and operation scope, including authorized professional upload and list access.
    // TIMELINE_READ permits only patients, verified guardians and verified doctors within authorized scope.
    // EMERGENCY_PROFILE_READ/WRITE permit only the patient owner or a verified guardian with the required scope.
    // EMERGENCY_QR_CREATE/REVOKE permit only the patient account that owns the profile, never a guardian.
    // EMERGENCY_ACCESS_AUTHORIZE/REVIEW require an active scoped administrator.
    // EMERGENCY_ACCESS_HISTORY requires an active patient owner or verified guardian within scope.
    // AI_PATIENT_SCOPE requires an active patient, verified guardian or verified doctor within current patient scope.
    boolean mayAccessPatient(Long actorId, Long patientId, RecordPermission permission);

    // Check current roles, verified professional/guardian scope, ownership and unexpired, unrevoked consent.
    // DOWNLOAD requires explicit download permission; REVIEW_AUTHENTICITY requires a qualified reviewer.
    // AI_SOURCE requires current consent specifically allowing AI processing and disclosure for this record.
    boolean mayAccessRecord(Long actorId, Long patientId, Long recordId, RecordPermission permission);

    // Clinical event visibility may require Member 2's source scope. Deny until that check is integrated.
    default boolean mayAccessClinicalTimelineEvent(Long actorId, Long patientId, Long timelineId, Long recordId,
            String eventType) {
        return false;
    }

    // Combine Member 1's current account/role status and Member 2's current verified doctor status.
    default boolean isActiveVerifiedDoctor(Long userId) {
        return false;
    }

    // Check MFA for the current authenticated session, not an enrollment flag or a request-body value.
    default boolean hasCurrentMfa(Long actorId) {
        return false;
    }

    // Check the current active doctor/lab account role; pending professionals must be eligible to onboard.
    default boolean maySubmitVerification(Long actorId, Long doctorId, Long labId) {
        return false;
    }

    // Require an active administrator with operation scope. A null resource ID checks operation-level scope;
    // a non-null ID checks the particular verification, complaint, account or audit event for that permission.
    // DASHBOARD_VERIFICATIONS / DASHBOARD_COMPLAINTS cover aggregate scope over the corresponding local rows.
    default boolean mayAdminister(Long actorId, AdminPermission permission, Long resourceId) {
        return false;
    }

    // Filter emergency access and QR audit events by this patient before paging; redact sensitive details.
    default Page<AuditLogResponse> findEmergencyAccessHistory(Long actorId, Long patientId, Pageable pageable) {
        throw new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE",
                "Shared emergency audit history is unavailable.");
    }

    RecordConsentResponse grantConsent(Long actorId, Long patientId, Long recordId, RecordShareRequest request);

    // Denied events must survive rollback. The adapter must redact sensitive content.
    void audit(Long actorId, Long patientId, String resourceType, Long resourceId, String action, String outcome, String reason,
            String requestId);
}

