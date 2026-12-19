package com.aarovya.emergency.service;

import java.time.DateTimeException;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.aarovya.emergency.dto.request.EmergencyAccessRequestDto;
import com.aarovya.emergency.dto.request.EmergencyDecisionRequest;
import com.aarovya.emergency.dto.request.EmergencyReviewRequest;
import com.aarovya.emergency.dto.response.AuditLogResponse;
import com.aarovya.emergency.dto.response.EmergencyDecisionResponse;
import com.aarovya.emergency.dto.response.EmergencyProfileResponse;
import com.aarovya.emergency.dto.response.EmergencyRequestResponse;
import com.aarovya.emergency.dto.response.EmergencyReviewResponse;
import com.aarovya.emergency.entity.EmergencyAccessGrant;
import com.aarovya.emergency.entity.EmergencyAccessRequest;
import com.aarovya.emergency.entity.EmergencyProfile;
import com.aarovya.emergency.entity.EmergencyQrToken;
import com.aarovya.emergency.enums.EmergencyRequestStatus;
import com.aarovya.emergency.integration.EmergencyGrantRevocation;
import com.aarovya.emergency.qr.EmergencyQrCodec;
import com.aarovya.emergency.repository.EmergencyAccessGrantRepository;
import com.aarovya.emergency.repository.EmergencyAccessRequestRepository;
import com.aarovya.emergency.repository.EmergencyProfileRepository;
import com.aarovya.emergency.repository.EmergencyQrTokenRepository;
import com.aarovya.record.enums.RecordPermission;
import com.aarovya.record.exception.RecordException;

@Service
@Transactional
public class EmergencyAccessService implements EmergencyGrantRevocation {

    private static final String REQUEST_RESOURCE = "EMERGENCY_ACCESS_REQUEST";
    private static final String GRANT_RESOURCE = "EMERGENCY_ACCESS_GRANT";
    private static final String HISTORY_RESOURCE = "EMERGENCY_ACCESS_HISTORY";

    private final EmergencyAccessRequestRepository requests;
    private final EmergencyAccessGrantRepository grants;
    private final EmergencyQrTokenRepository tokens;
    private final EmergencyProfileRepository profiles;
    private final EmergencyAuthorization authorization;
    private final EmergencyQrCodec codec;
    private final String maximumLifetime;

    public EmergencyAccessService(EmergencyAccessRequestRepository requests, EmergencyAccessGrantRepository grants,
            EmergencyQrTokenRepository tokens, EmergencyProfileRepository profiles, EmergencyAuthorization authorization,
            EmergencyQrCodec codec, @Value("${aarovya.emergency.grant.max-lifetime}") String maximumLifetime) {
        this.requests = requests;
        this.grants = grants;
        this.tokens = tokens;
        this.profiles = profiles;
        this.authorization = authorization;
        this.codec = codec;
        this.maximumLifetime = maximumLifetime;
    }

    public EmergencyRequestResponse requestAccess(EmergencyAccessRequestDto input, String requestId) {
        Long actor = authorization.currentActor();
        requireDoctor(actor, null, REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId);
        if (input == null || !validText(input.getJustification(), 10)) {
            throw invalid("A meaningful justification of at least 10 characters is required.");
        }
        if (!codec.isTokenFormat(input.getToken())) {
            throw denied(actor, null, REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId,
                    HttpStatus.NOT_FOUND, "EMERGENCY_QR_INVALID", "Emergency QR unavailable.");
        }

        // Resolve identifiers only, then lock the same profile used by QR rotation and revocation.
        Long qrId = tokens.findQrIdByTokenHash(codec.hashToken(input.getToken())).orElseThrow(() -> denied(actor, null,
                REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId, HttpStatus.NOT_FOUND,
                "EMERGENCY_QR_INVALID", "Emergency QR unavailable."));
        EmergencyProfile profile = lockProfileForQr(qrId, actor, REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId);
        Long patientId = profile.getPatientId();
        requireDoctor(actor, patientId, REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId);
        EmergencyQrToken token = tokens.findById(qrId).orElseThrow(() -> denied(actor, patientId, REQUEST_RESOURCE, null,
                "EMERGENCY_ACCESS_REQUEST", requestId, HttpStatus.NOT_FOUND, "EMERGENCY_QR_INVALID", "Emergency QR unavailable."));
        if (!token.isActiveAt(OffsetDateTime.now())) {
            throw denied(actor, patientId, REQUEST_RESOURCE, null, "EMERGENCY_ACCESS_REQUEST", requestId,
                    HttpStatus.NOT_FOUND, "EMERGENCY_QR_INVALID", "Emergency QR unavailable.");
        }

        EmergencyAccessRequest request = new EmergencyAccessRequest(qrId, actor, input.getJustification().strip(),
                EmergencyRequestStatus.PENDING, now());
        request = requests.saveAndFlush(request);
        authorization.audit(actor, patientId, REQUEST_RESOURCE, request.getRequestId(), "EMERGENCY_ACCESS_REQUEST", "ALLOWED",
                null, requestId);
        return new EmergencyRequestResponse(request.getRequestId(), request.getStatus(), request.getRequestedAt());
    }

    public EmergencyDecisionResponse authorizeRequest(Long id, EmergencyDecisionRequest input, String requestId) {
        validateId(id);
        if (input == null || (input.getDecision() != EmergencyRequestStatus.APPROVED
                && input.getDecision() != EmergencyRequestStatus.REJECTED) || !validText(input.getReason(), 1)) {
            throw invalid("A decision of APPROVED or REJECTED and a reason are required.");
        }
        Long actor = authorization.currentActor();
        String action = RecordPermission.EMERGENCY_ACCESS_AUTHORIZE.name();
        requireMfa(actor, null, REQUEST_RESOURCE, id, action, requestId);
        Long qrId = qrIdForRequest(id, actor, REQUEST_RESOURCE, id, action, requestId);
        EmergencyProfile profile = lockProfileForQr(qrId, actor, REQUEST_RESOURCE, id, action, requestId);
        Long patientId = profile.getPatientId();
        requireMfa(actor, patientId, REQUEST_RESOURCE, id, action, requestId);
        authorization.requirePatientAccess(actor, patientId, REQUEST_RESOURCE, id, RecordPermission.EMERGENCY_ACCESS_AUTHORIZE,
                requestId);

        // The profile lock serializes approvals against other approvals and QR invalidation.
        EmergencyAccessRequest request = requests.findById(id).orElseThrow(() -> missing(actor, patientId, REQUEST_RESOURCE,
                id, action, requestId));
        if (actor.equals(request.getProfessionalId())) {
            throw denied(actor, patientId, REQUEST_RESOURCE, id, action, requestId, HttpStatus.FORBIDDEN,
                    "SELF_APPROVAL_DENIED", "An independent administrator must decide the request.");
        }
        if (request.getStatus() != EmergencyRequestStatus.PENDING) {
            throw denied(actor, patientId, REQUEST_RESOURCE, id, action, requestId, HttpStatus.CONFLICT,
                    "EMERGENCY_REQUEST_DECIDED", "The emergency access request has already been decided.");
        }

        EmergencyAccessGrant grant = null;
        if (input.getDecision() == EmergencyRequestStatus.APPROVED) {
            if (!authorization.isActiveVerifiedDoctor(request.getProfessionalId())) {
                throw denied(actor, patientId, REQUEST_RESOURCE, id, action, requestId, HttpStatus.FORBIDDEN,
                        "PROFESSIONAL_NOT_ELIGIBLE", "The requester is no longer eligible for emergency access.");
            }
            EmergencyQrToken token = tokens.findById(qrId).orElseThrow(() -> missing(actor, patientId, REQUEST_RESOURCE,
                    id, action, requestId));
            OffsetDateTime start = now();
            if (!token.isActiveAt(OffsetDateTime.now())) {
                throw denied(actor, patientId, REQUEST_RESOURCE, id, action, requestId, HttpStatus.CONFLICT,
                        "EMERGENCY_QR_INACTIVE", "The emergency QR is expired or revoked.");
            }
            OffsetDateTime expiry = grantExpiry(start, token.getExpiresAt());
            if (!expiry.isAfter(OffsetDateTime.now())) {
                throw denied(actor, patientId, REQUEST_RESOURCE, id, action, requestId, HttpStatus.CONFLICT,
                        "EMERGENCY_QR_INACTIVE", "The emergency QR is expired or revoked.");
            }
            grant = new EmergencyAccessGrant(id, start, expiry);
        }

        request.setStatus(input.getDecision());
        request.setDecidedBy(actor);
        request.setDecidedAt(grant == null ? now() : grant.getValidFrom());
        requests.saveAndFlush(request);
        if (grant != null) {
            grant = grants.saveAndFlush(grant);
        }
        // The shared audit adapter redacts the free-text decision reason; it is never application-logged.
        authorization.audit(actor, patientId, REQUEST_RESOURCE, id, action, "ALLOWED",
                input.getDecision().name() + ": " + input.getReason().strip(), requestId);
        return new EmergencyDecisionResponse(id, request.getStatus(), request.getDecidedAt(),
                grant == null ? null : grant.getGrantId(), grant == null ? null : grant.getValidFrom(),
                grant == null ? null : grant.getExpiresAt());
    }

    public EmergencyProfileResponse getGrantedProfile(Long grantId, String requestId) {
        validateId(grantId);
        Long actor = authorization.currentActor();
        String action = "EMERGENCY_ACCESS_READ";
        requireDoctor(actor, null, GRANT_RESOURCE, grantId, action, requestId);
        Long id = requestIdForGrant(grantId, actor, action, requestId);
        Long qrId = qrIdForRequest(id, actor, GRANT_RESOURCE, grantId, action, requestId);
        EmergencyProfile profile = lockProfileForQr(qrId, actor, GRANT_RESOURCE, grantId, action, requestId);
        Long patientId = profile.getPatientId();
        requireDoctor(actor, patientId, GRANT_RESOURCE, grantId, action, requestId);

        EmergencyAccessRequest request = requests.findById(id).orElseThrow(() -> missing(actor, patientId, GRANT_RESOURCE,
                grantId, action, requestId));
        EmergencyAccessGrant grant = grants.findById(grantId).orElseThrow(() -> missing(actor, patientId, GRANT_RESOURCE,
                grantId, action, requestId));
        EmergencyQrToken token = tokens.findById(qrId).orElseThrow(() -> missing(actor, patientId, GRANT_RESOURCE,
                grantId, action, requestId));

        OffsetDateTime current = OffsetDateTime.now();
        if (!actor.equals(request.getProfessionalId()) || request.getStatus() != EmergencyRequestStatus.APPROVED
                || !token.isActiveAt(current) || grant.getRevokedAt() != null || current.isBefore(grant.getValidFrom())
                || !grant.getExpiresAt().isAfter(current) || grant.getExpiresAt().isAfter(token.getExpiresAt())) {
            throw denied(actor, patientId, GRANT_RESOURCE, grantId, action, requestId, HttpStatus.FORBIDDEN,
                    "EMERGENCY_GRANT_DENIED", "Emergency access is not available.");
        }
        authorization.audit(actor, patientId, GRANT_RESOURCE, grantId, action, "ALLOWED", null, requestId);
        // Reuse EmergencyProfileResponse, but leave administrative identifiers and version fields absent.
        return new EmergencyProfileResponse(null, null, profile.getBloodGroup(), profile.getAllergies(),
                profile.getMedicalConditions(), profile.getEssentialMedications(), profile.getEmergencyNotes(), null, null);
    }

    public Page<AuditLogResponse> getAccessHistory(Long patientId, int page, int size, String requestId) {
        validateId(patientId);
        if (page < 0 || size < 1 || size > 100) {
            throw invalid("Page must be non-negative and size must be between 1 and 100.");
        }
        Long actor = authorization.currentActor();
        authorization.requirePatientAccess(actor, patientId, HISTORY_RESOURCE, null, RecordPermission.EMERGENCY_ACCESS_HISTORY,
                requestId);
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "auditId"));
        Page<AuditLogResponse> history = authorization.findEmergencyAccessHistory(actor, patientId, pageable);
        if (history == null) {
            throw unavailable("Shared emergency audit history is unavailable.");
        }
        // The adapter filters before paging. Reject an incorrectly scoped page rather than disclosing it.
        for (AuditLogResponse event : history) {
            if (event == null || !patientId.equals(event.getPatientId()) || event.getAction() == null
                    || !(event.getAction().startsWith("EMERGENCY_ACCESS_") || event.getAction().startsWith("EMERGENCY_QR_"))) {
                throw unavailable("Shared emergency audit history returned an invalid scope.");
            }
        }
        authorization.audit(actor, patientId, HISTORY_RESOURCE, null, "EMERGENCY_ACCESS_HISTORY", "ALLOWED", null, requestId);
        return history;
    }

    public EmergencyReviewResponse reviewGrant(Long grantId, EmergencyReviewRequest input, String requestId) {
        validateId(grantId);
        if (input == null || !validText(input.getDecision(), 1) || input.getDecision().strip().length() > 30
                || !validText(input.getNotes(), 1)) {
            throw invalid("A review decision of at most 30 characters and notes are required.");
        }
        Long actor = authorization.currentActor();
        String action = RecordPermission.EMERGENCY_ACCESS_REVIEW.name();
        requireMfa(actor, null, GRANT_RESOURCE, grantId, action, requestId);
        Long id = requestIdForGrant(grantId, actor, action, requestId);
        Long qrId = qrIdForRequest(id, actor, GRANT_RESOURCE, grantId, action, requestId);
        EmergencyProfile profile = lockProfileForQr(qrId, actor, GRANT_RESOURCE, grantId, action, requestId);
        Long patientId = profile.getPatientId();
        requireMfa(actor, patientId, GRANT_RESOURCE, grantId, action, requestId);
        authorization.requirePatientAccess(actor, patientId, GRANT_RESOURCE, grantId, RecordPermission.EMERGENCY_ACCESS_REVIEW,
                requestId);

        EmergencyAccessRequest request = requests.findById(id).orElseThrow(() -> missing(actor, patientId, GRANT_RESOURCE,
                grantId, action, requestId));
        EmergencyAccessGrant grant = grants.findById(grantId).orElseThrow(() -> missing(actor, patientId, GRANT_RESOURCE,
                grantId, action, requestId));
        if (request.getStatus() != EmergencyRequestStatus.APPROVED) {
            throw denied(actor, patientId, GRANT_RESOURCE, grantId, action, requestId, HttpStatus.CONFLICT,
                    "EMERGENCY_REQUEST_NOT_APPROVED", "Only a grant from an approved request can be reviewed.");
        }
        if (actor.equals(request.getProfessionalId()) || actor.equals(request.getDecidedBy())) {
            throw denied(actor, patientId, GRANT_RESOURCE, grantId, action, requestId, HttpStatus.FORBIDDEN,
                    "INDEPENDENT_REVIEW_REQUIRED", "An independent administrator must review the grant.");
        }
        if (grant.getReviewedBy() != null) {
            throw denied(actor, patientId, GRANT_RESOURCE, grantId, action, requestId, HttpStatus.CONFLICT,
                    "EMERGENCY_GRANT_REVIEWED", "The emergency grant has already been reviewed.");
        }

        grant.setReviewedBy(actor);
        grant.setReviewedAt(now());
        grant.setReviewOutcome(input.getDecision().strip());
        grants.saveAndFlush(grant);
        authorization.audit(actor, patientId, GRANT_RESOURCE, grantId, action, "ALLOWED",
                "Review " + grant.getReviewOutcome() + ": " + input.getNotes().strip(), requestId);
        return new EmergencyReviewResponse(grantId, actor, grant.getReviewedAt(), grant.getReviewOutcome());
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void revokeAssociatedGrants(Long qrId, OffsetDateTime revokedAt) {
        // Phase 4 already holds the parent profile lock. Approval/read use that same lock.
        Long profileId = tokens.findProfileIdByQrId(qrId).orElseThrow(() -> invalid("Emergency QR not found."));
        profiles.findByIdForUpdate(profileId).orElseThrow(() -> invalid("Emergency profile not found."));
        List<EmergencyAccessGrant> associated = grants.findUnrevokedByQrId(qrId);
        for (EmergencyAccessGrant grant : associated) {
            grant.setRevokedAt(revokedAt);
        }
        grants.saveAllAndFlush(associated);
    }

    private EmergencyProfile lockProfileForQr(Long qrId, Long actor, String resourceType, Long resourceId, String action,
            String requestId) {
        Long profileId = tokens.findProfileIdByQrId(qrId).orElseThrow(() -> missing(actor, null, resourceType,
                resourceId, action, requestId));
        return profiles.findByIdForUpdate(profileId).orElseThrow(() -> missing(actor, null, resourceType, resourceId,
                action, requestId));
    }

    private Long qrIdForRequest(Long id, Long actor, String resourceType, Long resourceId, String action, String requestId) {
        return requests.findQrIdByRequestId(id).orElseThrow(() -> missing(actor, null, resourceType, resourceId, action, requestId));
    }

    private Long requestIdForGrant(Long grantId, Long actor, String action, String requestId) {
        return grants.findRequestIdByGrantId(grantId).orElseThrow(() -> missing(actor, null, GRANT_RESOURCE, grantId,
                action, requestId));
    }

    private void requireDoctor(Long actor, Long patientId, String resourceType, Long resourceId, String action, String requestId) {
        if (!authorization.isActiveVerifiedDoctor(actor)) {
            throw denied(actor, patientId, resourceType, resourceId, action, requestId, HttpStatus.FORBIDDEN,
                    "PROFESSIONAL_NOT_ELIGIBLE", "A verified doctor with an active account is required.");
        }
        requireMfa(actor, patientId, resourceType, resourceId, action, requestId);
    }

    private void requireMfa(Long actor, Long patientId, String resourceType, Long resourceId, String action, String requestId) {
        if (!authorization.hasCurrentMfa(actor)) {
            throw denied(actor, patientId, resourceType, resourceId, action, requestId, HttpStatus.FORBIDDEN,
                    "MFA_REQUIRED", "Multi-factor authentication is required.");
        }
    }

    private OffsetDateTime grantExpiry(OffsetDateTime start, OffsetDateTime qrExpiry) {
        try {
            Duration duration = Duration.parse(maximumLifetime);
            if (duration.isNegative() || duration.isZero()) {
                throw new IllegalArgumentException();
            }
            OffsetDateTime maximumExpiry = start.plus(duration).truncatedTo(ChronoUnit.MICROS);
            if (!maximumExpiry.isAfter(start)) {
                throw new IllegalArgumentException();
            }
            return maximumExpiry.isBefore(qrExpiry) ? maximumExpiry : qrExpiry;
        } catch (DateTimeException | IllegalArgumentException | ArithmeticException ex) {
            throw unavailable("The emergency grant lifetime configuration is invalid.");
        }
    }

    private OffsetDateTime now() {
        return OffsetDateTime.now().truncatedTo(ChronoUnit.MICROS);
    }

    private boolean validText(String value, int minimum) {
        return value != null && value.length() <= 10000 && value.strip().length() >= minimum && value.indexOf('\0') < 0;
    }

    private void validateId(Long id) {
        if (id == null || id <= 0) {
            throw invalid("A positive ID is required.");
        }
    }

    private RecordException invalid(String message) {
        return new RecordException(HttpStatus.BAD_REQUEST, "INVALID_INPUT", message);
    }

    private RecordException unavailable(String message) {
        return new RecordException(HttpStatus.SERVICE_UNAVAILABLE, "DEPENDENCY_UNAVAILABLE", message);
    }

    private RecordException missing(Long actor, Long patientId, String resourceType, Long resourceId, String action,
            String requestId) {
        return denied(actor, patientId, resourceType, resourceId, action, requestId, HttpStatus.NOT_FOUND,
                "EMERGENCY_ACCESS_NOT_FOUND", "Emergency access resource not found.");
    }

    private RecordException denied(Long actor, Long patientId, String resourceType, Long resourceId, String action,
            String requestId, HttpStatus status, String code, String message) {
        authorization.audit(actor, patientId, resourceType, resourceId, action, "DENIED", message, requestId);
        return new RecordException(status, code, message);
    }
}
